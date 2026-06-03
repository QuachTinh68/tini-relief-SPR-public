import { useEffect, useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useParams } from 'react-router-dom'

import ToastMessage from '../../../components/shared/ToastMessage'
import StagingPointDetailView from '../../../components/history/ui/staging-points/StagingPointDetailView'
import StagingPointFormModal from '../../../components/history/ui/staging-points/StagingPointFormModal'
import { queryKeys } from '../../common/queryKeys'
import { fetchAdminStagingCampaignOptions, fetchAdminStagingPointDetail, updateAdminStagingPoint } from './api/stagingPointsApi'
import { fetchAdminVolunteers } from '../../admin/requests/api/adminVolunteersApi'
import { validateStagingPointForm } from './stagingPointFormValidation'

export default function StagingPointDetailContainer() {
  const { pointId } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [draft, setDraft] = useState(null)
  const [formOpen, setFormOpen] = useState(false)
  const [form, setForm] = useState(null)
  const [formErrors, setFormErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [toast, setToast] = useState({ open: false, title: '', message: '', variant: 'info' })

  function showToast(title, message, variant = 'info') {
    setToast({ open: true, title, message, variant })
  }

  function closeToast() {
    setToast((current) => ({ ...current, open: false }))
  }

  const detailQuery = useQuery({
    queryKey: queryKeys.admin.stagingPointDetail(pointId),
    queryFn: () => fetchAdminStagingPointDetail(pointId),
    enabled: Boolean(pointId),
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

  const updateMutation = useMutation({
    mutationFn: (payload) => updateAdminStagingPoint(pointId, payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.admin.stagingPointDetail(pointId) })
      await queryClient.invalidateQueries({ queryKey: ['admin', 'staging-points'] })
      setFormOpen(false)
      setForm(null)
      setFormErrors({})
      setSubmitError('')
      showToast('Cập nhật điểm tập kết thành công', 'Thông tin đã được lưu.', 'success')
    },
  })

  useEffect(() => {
    if (!detailQuery.data) return
    setDraft(detailQuery.data)
  }, [detailQuery.data])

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

  if (detailQuery.isPending || !draft) return <div className="sp-empty">Đang tải chi tiết điểm tập kết...</div>
  if (detailQuery.isError) return <div className="sp-empty">Không tải được dữ liệu. Vui lòng thử lại.</div>

  function openEditModal() {
    setFormErrors({})
    setSubmitError('')
    setForm({
      campaignId: draft.campaignLinks?.[0]?.campaignId || '',
      name: draft.name || '',
      addressText: draft.addressText || '',
      contactName: draft.contactName || '',
      contactPhone: draft.contactPhone || '',
      lat: draft.lat ?? '',
      lng: draft.lng ?? '',
      note: draft.note || '',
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
          const la = window.prompt('Nhập Latitude (ví dụ: 16.447110):', String(form?.lat || ''))
          const ln = window.prompt('Nhập Longitude (ví dụ: 107.577820):', String(form?.lng || ''))
          if (la === null || ln === null) return
          apply(String(la).trim(), String(ln).trim())
        },
        { enableHighAccuracy: true, timeout: 10000 },
      )
      return
    }
    const la = window.prompt('Nhập Latitude (ví dụ: 16.447110):', String(form?.lat || ''))
    const ln = window.prompt('Nhập Longitude (ví dụ: 107.577820):', String(form?.lng || ''))
    if (la === null || ln === null) return
    apply(String(la).trim(), String(ln).trim())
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

  function toPayload() {
    const campaignIdValue = String(form?.campaignId || '').trim()
    const contactName = String(form?.contactName || '').trim()
    const contactPhone = contactName ? String(form?.contactPhone || '').trim() : ''
    return {
      campaignId: campaignIdValue ? campaignIdValue : null,
      name: String(form?.name || '').trim(),
      addressText: String(form?.addressText || '').trim(),
      lat: Number(form?.lat),
      lng: Number(form?.lng),
      contactName,
      contactPhone,
      note: String(form?.note || ''),
    }
  }

  function handleSubmit() {
    const nextErrors = validateStagingPointForm(form, campaignOptions, { requireVolunteer: Boolean(draft.requiresVolunteer) })
    setFormErrors(nextErrors)
    if (Object.keys(nextErrors).length) {
      setSubmitError('')
      return
    }
    setSubmitError('')
    updateMutation.mutate(toPayload(), {
      onError: (err) => setSubmitError(String(err?.message || 'Không thể lưu điểm tập kết.')),
    })
  }

  return (
    <>
      <StagingPointDetailView
        detail={draft}
        onBack={() => navigate('/admin/staging-points')}
        onOpenEdit={openEditModal}
        onOpenCampaignDetail={(campaignId) => {
          if (!campaignId) return
          navigate(`/admin/campaigns/${campaignId}`)
        }}
      />
      <StagingPointFormModal
        open={formOpen}
        form={form || { campaignId: '', name: '', addressText: '', contactName: '', contactPhone: '', lat: '', lng: '', note: '' }}
        onClose={() => { setFormOpen(false); setForm(null); setFormErrors({}); setSubmitError('') }}
        onChange={handleFormChange}
        campaignOptions={campaignOptions}
        contactOptions={contactOptions}
        onPickCoordinates={handlePickCoordinates}
        onUseCurrentLocation={useCurrentLocationForForm}
        onSubmit={handleSubmit}
        title="Chỉnh sửa điểm tập kết"
        submitText="Lưu"
        fieldErrors={formErrors}
        submitError={submitError}
        submitting={updateMutation.isPending}
        requireVolunteer={Boolean(draft.requiresVolunteer)}
        addressMapResetKey={`detail-${pointId}-${formOpen ? 'open' : 'closed'}`}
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
    </>
  )
}
