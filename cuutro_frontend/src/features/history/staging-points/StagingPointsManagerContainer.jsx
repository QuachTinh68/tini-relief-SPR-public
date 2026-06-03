import { useEffect, useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'

import ToastMessage from '../../../components/shared/ToastMessage'
import StagingPointFormModal from '../../../components/history/ui/staging-points/StagingPointFormModal'
import StagingPointsTable from '../../../components/history/ui/staging-points/StagingPointsTable'
import Pagination from '../../admin/common/components/Pagination'
import PanelHeader from '../../admin/common/components/PanelHeader'
import { queryKeys } from '../../common/queryKeys'
import {
  createAdminStagingPoint,
  deleteAdminStagingPoint,
  fetchAdminStagingCampaignOptions,
  fetchAdminStagingPointDetail,
  fetchAdminStagingPoints,
  updateAdminStagingPoint,
} from './api/stagingPointsApi'
import { fetchAdminVolunteers } from '../../admin/requests/api/adminVolunteersApi'
import { validateStagingPointForm } from './stagingPointFormValidation'

const PAGE_SIZE = 8

function emptyForm() { return { campaignId: '', name: '', addressText: '', contactName: '', contactPhone: '', lat: '', lng: '', note: '' } }

export default function StagingPointsManagerContainer() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [q, setQ] = useState('')
  const [page, setPage] = useState(0)
  const [formOpen, setFormOpen] = useState(false)
  const [editingId, setEditingId] = useState('')
  const [form, setForm] = useState(emptyForm)
  const [formErrors, setFormErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  /** Điểm đã có tiếp nhận (tiep_nhan) — bắt buộc volunteer khi lưu (đồng bộ backend). */
  const [requireVolunteer, setRequireVolunteer] = useState(false)
  const [deleteDialog, setDeleteDialog] = useState({ open: false, id: '', name: '' })
  const [toast, setToast] = useState({ open: false, title: '', message: '', variant: 'info' })

  function showToast(title, message, variant = 'info') {
    setToast({ open: true, title, message, variant })
  }

  function closeToast() {
    setToast((current) => ({ ...current, open: false }))
  }

  const listQuery = useQuery({
    queryKey: queryKeys.admin.stagingPointsList({ q, page, size: PAGE_SIZE }),
    queryFn: () => fetchAdminStagingPoints({ q, campaignId: '', page, size: PAGE_SIZE }),
    placeholderData: (prev) => prev,
    refetchInterval: 10000,
  })

  const campaignOptionsQuery = useQuery({
    queryKey: queryKeys.admin.stagingCampaignOptions(),
    queryFn: fetchAdminStagingCampaignOptions,
    staleTime: 60000,
  })
  const volunteersQuery = useQuery({
    queryKey: queryKeys.admin.volunteers(),
    queryFn: fetchAdminVolunteers,
    staleTime: 30000,
  })

  const upsertMutation = useMutation({
    mutationFn: (payload) => (editingId ? updateAdminStagingPoint(editingId, payload) : createAdminStagingPoint(payload)),
    onSuccess: async () => {
      const isEdit = Boolean(editingId)
      await queryClient.invalidateQueries({ queryKey: ['admin', 'staging-points'] })
      setFormOpen(false)
      setEditingId('')
      setForm(emptyForm())
      setFormErrors({})
      setSubmitError('')
      showToast(
        isEdit ? 'Cập nhật điểm tập kết thành công' : 'Thêm điểm tập kết thành công',
        isEdit ? 'Thông tin đã được lưu.' : 'Điểm mới đã được tạo và ghi nhận trong hệ thống.',
        'success',
      )
    },
  })
  const deleteMutation = useMutation({
    mutationFn: (id) => deleteAdminStagingPoint(id),
    onMutate: async (deletedId) => {
      await queryClient.cancelQueries({ queryKey: ['admin', 'staging-points', 'list'] })
      const listKey = queryKeys.admin.stagingPointsList({ q, page, size: PAGE_SIZE })
      const previousList = queryClient.getQueryData(listKey)

      const patchList = (prev) => {
        if (!prev?.items?.length) return prev
        const idStr = String(deletedId)
        const had = prev.items.some((row) => String(row.id) === idStr)
        const nextItems = prev.items.filter((row) => String(row.id) !== idStr)
        return {
          ...prev,
          items: nextItems,
          total: Math.max(0, Number(prev.total || 0) - (had ? 1 : 0)),
        }
      }

      if (previousList) queryClient.setQueryData(listKey, patchList(previousList))

      queryClient.removeQueries({ queryKey: queryKeys.admin.stagingPointDetail(deletedId) })

      return { previousList, listKey }
    },
    onError: (err, _deletedId, ctx) => {
      if (ctx?.previousList !== undefined) queryClient.setQueryData(ctx.listKey, ctx.previousList)
      showToast('Không thể xóa', String(err?.message || 'Vui lòng thử lại.'), 'error')
    },
    onSuccess: (_data, deletedId) => {
      showToast('Đã xóa điểm tập kết', 'Điểm đã được gỡ khỏi danh sách.', 'success')
      void queryClient.invalidateQueries({ queryKey: ['admin', 'staging-points', 'list'] })
      queryClient.removeQueries({ queryKey: queryKeys.admin.stagingPointDetail(deletedId) })
    },
  })

  useEffect(() => {
    const len = listQuery.data?.items?.length
    if (len !== 0) return
    if (page <= 0) return
    if (listQuery.isFetching || listQuery.isPending) return
    setPage((p) => Math.max(0, p - 1))
  }, [listQuery.data?.items?.length, page, listQuery.isFetching, listQuery.isPending])

  useEffect(() => {
    if (!deleteDialog.open) return undefined
    const onKeyDown = (event) => {
      if (event.key === 'Escape' && !deleteMutation.isPending) {
        setDeleteDialog({ open: false, id: '', name: '' })
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [deleteDialog.open, deleteMutation.isPending])

  const total = Number(listQuery.data?.total || 0)
  const totalPages = useMemo(() => {
    const size = Number(listQuery.data?.size || PAGE_SIZE)
    return Math.max(1, Math.ceil(total / size))
  }, [listQuery.data?.size, total])

  const clearSearchAndFilters = () => {
    setQ('')
    setPage(0)
  }
  const campaignOptions = useMemo(() => campaignOptionsQuery.data || [], [campaignOptionsQuery.data])
  const contactOptions = useMemo(() => {
    const rows = Array.isArray(volunteersQuery.data) ? volunteersQuery.data : []
    const map = new Map()
    rows.forEach((row) => {
      const name = String(row?.fullName || '').trim()
      if (!name) return
      if (!map.has(name)) {
        map.set(name, {
          value: name,
          label: name,
          phone: String(row?.phone || '').trim(),
          skillsCodes: Array.isArray(row?.skillsCodes)
            ? row.skillsCodes.map((s) => String(s).toUpperCase())
            : [],
          skillsNote: String(row?.skillsNote || '').trim(),
          areaCodes: Array.isArray(row?.areaCodes) ? row.areaCodes.map((a) => String(a).trim()).filter(Boolean) : [],
          areaNote: String(row?.areaNote || '').trim(),
        })
      }
    })
    return [...map.values()]
  }, [volunteersQuery.data])

  async function openEditModal(id) {
    setFormErrors({})
    setSubmitError('')
    const detail = await queryClient.fetchQuery({
      queryKey: queryKeys.admin.stagingPointDetail(id),
      queryFn: () => fetchAdminStagingPointDetail(id),
      staleTime: 10000,
    })
    setEditingId(id)
    setRequireVolunteer(Boolean(detail.requiresVolunteer))
    setForm({
      campaignId: detail.campaignLinks?.[0]?.campaignId || '',
      name: detail.name || '',
      addressText: detail.addressText || '',
      contactName: detail.contactName || '',
      contactPhone: detail.contactPhone || '',
      lat: detail.lat ?? '',
      lng: detail.lng ?? '',
      note: detail.note || '',
    })
    setFormOpen(true)
  }

  function handlePickCoordinates(lat, lng, extra = {}) {
    setForm((prev) => ({
      ...prev,
      lat: lat ?? '',
      lng: lng ?? '',
      ...(extra.addressText != null ? { addressText: String(extra.addressText) } : {}),
    }))
    setFormErrors((prev) => {
      const next = { ...prev }
      delete next.lat
      delete next.lng
      delete next.location
      if (extra.addressText != null) delete next.addressText
      return next
    })
    setSubmitError('')
  }

  function useCurrentLocationForForm() {
    const apply = (la, ln) => handlePickCoordinates(la, ln, {})
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => apply(
          Number(position.coords.latitude).toFixed(7),
          Number(position.coords.longitude).toFixed(7),
        ),
        () => {
          const la = window.prompt('Nhập Latitude (ví dụ: 16.447110):', String(form.lat || ''))
          const ln = window.prompt('Nhập Longitude (ví dụ: 107.577820):', String(form.lng || ''))
          if (la === null || ln === null) return
          apply(String(la).trim(), String(ln).trim())
        },
        { enableHighAccuracy: true, timeout: 10000 },
      )
      return
    }
    const la = window.prompt('Nhập Latitude (ví dụ: 16.447110):', String(form.lat || ''))
    const ln = window.prompt('Nhập Longitude (ví dụ: 107.577820):', String(form.lng || ''))
    if (la === null || ln === null) return
    apply(String(la).trim(), String(ln).trim())
  }

  function toPayload() {
    const campaignIdValue = String(form.campaignId || '').trim()
    const contactName = String(form.contactName || '').trim()
    const contactPhone = contactName ? String(form.contactPhone || '').trim() : ''
    return {
      campaignId: campaignIdValue ? campaignIdValue : null,
      name: String(form.name || '').trim(),
      addressText: String(form.addressText || '').trim(),
      lat: Number(form.lat),
      lng: Number(form.lng),
      contactName,
      contactPhone,
      note: String(form.note || ''),
    }
  }

  function handleSubmit() {
    const nextErrors = validateStagingPointForm(form, campaignOptions, { requireVolunteer })
    setFormErrors(nextErrors)
    if (Object.keys(nextErrors).length) {
      setSubmitError('')
      return
    }
    setSubmitError('')
    upsertMutation.mutate(toPayload(), {
      onError: (err) => setSubmitError(String(err?.message || 'Không thể lưu điểm tập kết.')),
    })
  }
  function handleFormChange(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }))
    setFormErrors((prev) => {
      const next = { ...prev }
      delete next[key]
      if (key === 'lat' || key === 'lng') delete next.location
      return next
    })
    setSubmitError('')
    if (key !== 'contactName') return
    if (!value) {
      setForm((prev) => ({ ...prev, contactPhone: '' }))
      return
    }
    const selected = contactOptions.find((item) => item.value === value)
    if (selected?.phone) setForm((prev) => ({ ...prev, contactPhone: selected.phone }))
  }
  function openDeleteDialog(id, name) {
    setDeleteDialog({ open: true, id, name: String(name || '').trim() })
  }

  function closeDeleteDialog() {
    if (deleteMutation.isPending) return
    setDeleteDialog({ open: false, id: '', name: '' })
  }

  function confirmDeleteStagingPoint() {
    if (!deleteDialog.open || !deleteDialog.id || deleteMutation.isPending) return
    const id = deleteDialog.id
    setDeleteDialog({ open: false, id: '', name: '' })
    deleteMutation.mutate(id)
  }

  if (listQuery.isPending) return <div className="sp-empty">Đang tải danh sách điểm tập kết...</div>
  if (listQuery.isError) return <div className="sp-empty">Không tải được dữ liệu điểm tập kết.</div>

  return (
    <div className="sp-page">
      <header className="sp-topbar">
        <div><h1>Quản lý điểm tập kết</h1></div>
        <div className="sp-actions">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setEditingId('')
              setRequireVolunteer(false)
              setFormErrors({})
              setSubmitError('')
              setForm({ ...emptyForm(), campaignId: campaignOptions[0]?.value || '' })
              setFormOpen(true)
            }}
          >
            Thêm điểm tập kết
          </button>
        </div>
      </header>

      <section className="panel sp-panel">
        <PanelHeader title="Danh sách điểm tập kết" />
        <div className="filters sp-manager-filters">
          <div className="search-box">
            <i className="fa-solid fa-magnifying-glass search-icon" />
            <input value={q} onChange={(e) => { setQ(e.target.value); setPage(0) }} placeholder="Tìm theo tên điểm, chiến dịch, địa chỉ, keeper..." />
          </div>
        </div>

        <StagingPointsTable
          rows={listQuery.data?.items || []}
          onOpenDetail={(id) => navigate(`/admin/staging-points/${id}`)}
          onEdit={(id) => openEditModal(id)}
          onDelete={openDeleteDialog}
          deleteBusy={deleteMutation.isPending}
          appliedSearchQuery={q.trim()}
          onClearFilters={clearSearchAndFilters}
        />
        {total > 0 ? (
          <div className="sp-pagination">
            <Pagination page={page} totalPages={totalPages} onPrev={() => setPage((p) => Math.max(0, p - 1))} onNext={() => setPage((p) => p + 1)} />
          </div>
        ) : null}
      </section>

      {deleteDialog.open ? (
        <div className="arm-confirm-backdrop" role="presentation" onClick={closeDeleteDialog}>
          <div
            className="arm-confirm-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="sp-delete-staging-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="arm-confirm-icon">
              <i className="fa-solid fa-trash" aria-hidden />
            </div>
            <h3 id="sp-delete-staging-title">Xác nhận xóa điểm tập kết</h3>
            <p>
              {deleteDialog.name
                ? `Điểm "${deleteDialog.name}" sẽ bị xóa khỏi hệ thống. Bạn có muốn tiếp tục không?`
                : 'Điểm tập kết này sẽ bị xóa khỏi hệ thống. Bạn có muốn tiếp tục không?'}
            </p>
            <div className="arm-confirm-actions">
              <button type="button" className="btn arm-confirm-cancel-btn" onClick={closeDeleteDialog} disabled={deleteMutation.isPending}>
                Hủy
              </button>
              <button type="button" className="btn arm-confirm-delete-btn" onClick={confirmDeleteStagingPoint} disabled={deleteMutation.isPending}>
                Xóa điểm tập kết
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <StagingPointFormModal
        open={formOpen}
        form={form}
        onClose={() => {
          setFormOpen(false)
          setEditingId('')
          setRequireVolunteer(false)
          setForm(emptyForm())
          setFormErrors({})
          setSubmitError('')
        }}
        onChange={handleFormChange}
        campaignOptions={campaignOptions}
        contactOptions={contactOptions}
        onPickCoordinates={handlePickCoordinates}
        onUseCurrentLocation={useCurrentLocationForForm}
        onSubmit={handleSubmit}
        title={editingId ? 'Chỉnh sửa điểm tập kết' : 'Thêm điểm tập kết'}
        submitText={editingId ? 'Lưu' : 'Thêm'}
        fieldErrors={formErrors}
        submitError={submitError}
        submitting={upsertMutation.isPending}
        requireVolunteer={requireVolunteer}
        addressMapResetKey={`${formOpen ? 'open' : 'closed'}-${editingId || 'new'}`}
      />

      <ToastMessage
        open={toast.open}
        title={toast.title}
        message={toast.message}
        variant={toast.variant}
        durationMs={4000}
        onClose={closeToast}
        position="top-right"
      />
    </div>
  )
}
