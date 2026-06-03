import { useEffect, useMemo, useRef, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate, useParams } from 'react-router-dom'

import AdminCampaignOpenSuccessModal from '../../../features/admin/campaigns/components/campaign-open/AdminCampaignOpenSuccessModal'
import { fetchAdminCampaignDetail, isOpenChecklistOk } from '../../../features/admin/campaigns/api/adminCampaignApi'
import useAdminCampaignManage from '../../../features/admin/campaigns/hooks/useAdminCampaignManage'
import { queryKeys } from '../../../features/common/queryKeys'
import AdminCampaignClosedDetailPage from './AdminCampaignClosedDetailPage'
import { fetchAdminStagingPointDetail } from '../../../features/history/staging-points/api/stagingPointsApi'
import {
  formatCampaignDisplayCode,
  formatMoneyVnd,
  resolveMediaUrl,
} from '../../../features/admin/campaigns/utils/adminCampaignFormat'
import { STATUS_LABELS } from '../../../features/campaign-list/data/campaignListData'

import '../../../features/admin/campaigns/styles/adminCampaignShell.css'

function statusSelectClass(code) {
  const mod = String(code || '')
    .toUpperCase()
    .replace(/_/g, '-')
    .toLowerCase()
  if (mod === 'ready') return 'meta-select meta-select--ready'
  if (mod === 'fundraising-open') return 'meta-select meta-select--open'
  return 'meta-select meta-select--closed'
}

function buildOpenBlockers(activeChecklist) {
  const errs = []
  const nextOpenErrors = {}

  if (!activeChecklist?.hasName) {
    nextOpenErrors.name = 'Bắt buộc'
    errs.push({ id: 'open_name', message: 'Chưa có tên chiến dịch (hoặc chưa lưu).', target: 'name' })
  }
  if (!activeChecklist?.hasValidSchedule) {
    nextOpenErrors.fundraisingStartLocal = 'Chưa hợp lệ'
    nextOpenErrors.fundraisingEndLocal = 'Chưa hợp lệ'
    errs.push({ id: 'open_schedule', message: 'Chưa có thời gian gây quỹ hợp lệ (bắt đầu < kết thúc).', target: 'schedule' })
  }
  if (!activeChecklist?.hasNeeds) {
    nextOpenErrors.needs = 'Cần ít nhất 1 nhu cầu'
    errs.push({ id: 'open_needs', message: 'Chưa có ít nhất 1 nhu cầu.', target: 'needs' })
  }
  if (!activeChecklist?.hasTeam) {
    nextOpenErrors.team = 'Cần có đầu mối phụ trách'
    errs.push({
      id: 'open_team',
      message: 'Điểm tập kết đã liên kết nhưng chưa có volunteer phụ trách. Gán tại Quản lý điểm tập kết.',
      target: 'team',
    })
  }
  if (!activeChecklist?.hasOperationPoints) {
    nextOpenErrors.staging = 'Cần ít nhất 1 điểm tập kết'
    errs.push({ id: 'open_staging', message: 'Chưa liên kết điểm tập kết.', target: 'staging' })
  }
  if (!activeChecklist?.isReadyStatus) {
    nextOpenErrors.status = 'Phải ở trạng thái Chờ mở (READY)'
    errs.push({ id: 'open_status', message: 'Chiến dịch không ở trạng thái Chờ mở (READY).', target: 'status' })
  }

  return { errs, nextOpenErrors, allOk: isOpenChecklistOk(activeChecklist) }
}

const OPEN_FIELD_SCROLL_ORDER = [
  'name',
  'fundraisingStartLocal',
  'fundraisingEndLocal',
  'status',
  'team',
  'needs',
  'staging',
]

const SAVE_FIELD_SCROLL_ORDER = [
  'name',
  'fundraisingStartLocal',
  'fundraisingEndLocal',
  'description',
]

function scrollKeyToTarget(key) {
  if (key === 'fundraisingStartLocal' || key === 'fundraisingEndLocal') return 'schedule'
  return key
}

function firstErrorFieldKey(errors, order) {
  return order.find((key) => Boolean(errors?.[key]))
}

function mergeOpenScheduleHints(checklist, form, baseErrors) {
  const next = { ...baseErrors }
  if (checklist?.hasValidSchedule) return next

  const start = String(form?.fundraisingStartLocal || '').trim()
  const end = String(form?.fundraisingEndLocal || '').trim()
  const s = start ? new Date(start) : null
  const e = end ? new Date(end) : null
  const formValid =
    Boolean(start && end) &&
    s &&
    e &&
    !Number.isNaN(s.getTime()) &&
    !Number.isNaN(e.getTime()) &&
    e > s

  if (formValid) {
    next.fundraisingStartLocal = undefined
    next.fundraisingEndLocal = 'Bạn đã chỉnh thời gian nhưng chưa lưu. Vui lòng bấm “Lưu thay đổi”.'
  }
  return next
}

export default function AdminCampaignDetailPage() {
  const { campaignId } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [successOpen, setSuccessOpen] = useState(false)
  const [sendMailAfterOpen, setSendMailAfterOpen] = useState(true)
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false)

  const {
    loading,
    error,
    detail,
    form,
    setForm,
    save,
    saving,
    saveError,
    patchStatus,
    deleteCampaign,
    deletingCampaign,
    deleteCampaignError,
    openCampaign,
    opening,
    openError,
    uploadCover,
    uploadingCover,
    uploadCoverError,
    clearCover,
    clearingCover,
    clearCoverError,
    linkStagingPoint,
    linkingStagingPoint,
    linkStagingPointError,
    unlinkStagingPoint,
    unlinkingStagingPoint,
    unlinkStagingPointError,
    checklist,
    status,
    categoryOptions,
    settingPrimaryCategory,
    setPrimaryCategoryError,
    setPrimaryCategory,
    needs: campaignNeeds,
    needsLoading,
    needsError,
    createNeed,
    creatingNeed,
    createNeedError,
    updateNeed,
    updatingNeed,
    updateNeedError,
    deleteNeed,
    deletingNeed,
    deleteNeedError,
  } = useAdminCampaignManage(campaignId)

  const campaign = detail?.campaign
  const yeu = detail?.yeuCau
  const needs = campaignNeeds || []
  const stagingPointOptions = detail?.stagingPointOptions || []
  const stagingPoints = detail?.stagingPoints || []

  const statusLabel = STATUS_LABELS[status] || status || '—'
  const statusOptions = useMemo(
    () => [
      { value: 'READY', label: STATUS_LABELS.READY || 'READY' },
      // FUNDRAISING_OPEN phải mở qua flow riêng (checklist + opened_at)
      { value: 'FUNDRAISING_CLOSED', label: STATUS_LABELS.FUNDRAISING_CLOSED || 'FUNDRAISING_CLOSED' },
      { value: 'CLOSED', label: STATUS_LABELS.CLOSED || 'CLOSED' },
    ],
    []
  )

  const computedTargetAmount = useMemo(() => {
    const direct = Number(campaign?.targetAmount || 0)
    if (direct > 0) return direct

    const list = Array.isArray(campaignNeeds) ? campaignNeeds : []
    return list.reduce((sum, n) => {
      if (String(n?.kind || '').toUpperCase() !== 'CASH') return sum
      return sum + Number(n?.amount || 0)
    }, 0)
  }, [campaign?.targetAmount, campaignNeeds])

  const targetMoney = useMemo(() => formatMoneyVnd(computedTargetAmount), [computedTargetAmount])

  const campaignCodeDisplay = useMemo(
    () => formatCampaignDisplayCode({
      publicSlug: campaign?.publicSlug,
      campaignId,
      yeuShortId: yeu?.shortId,
    }),
    [campaign?.publicSlug, yeu?.shortId, campaignId]
  )

  const isOpen = String(status || '').toUpperCase() === 'FUNDRAISING_OPEN'
  const isClosedView = ['CLOSED', 'ARCHIVED'].includes(String(status || '').toUpperCase())
  const coverInputRef = useRef(null)
  const nameInputRef = useRef(null)
  const scheduleStartRef = useRef(null)
  const scheduleEndRef = useRef(null)
  const statusSelectRef = useRef(null)
  const needsPanelRef = useRef(null)
  const stagingSectionRef = useRef(null)
  const teamSectionRef = useRef(null)
  const [stagingSelectId, setStagingSelectId] = useState('')
  const [clientErrors, setClientErrors] = useState([])
  const [clientErrorBanner, setClientErrorBanner] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [attemptedSave, setAttemptedSave] = useState(false)
  const [openFieldErrors, setOpenFieldErrors] = useState({})
  const [attemptedOpen, setAttemptedOpen] = useState(false)
  const [responsibleVolunteer, setResponsibleVolunteer] = useState({ name: '', phone: '', pointId: '', pointName: '' })
  const [loadingResponsible, setLoadingResponsible] = useState(false)
  const [coverDragOver, setCoverDragOver] = useState(false)
  const [needModal, setNeedModal] = useState({ open: false, mode: 'create', id: '', kind: 'ITEM', name: '', unit: '', qty: '', amount: '' })
  const [needSubmitError, setNeedSubmitError] = useState('')
  const [needActionMenuId, setNeedActionMenuId] = useState('')

  useEffect(() => {
    if (!attemptedOpen) return
    const { nextOpenErrors } = buildOpenBlockers(checklist)
    setOpenFieldErrors(mergeOpenScheduleHints(checklist, form, nextOpenErrors))
  }, [attemptedOpen, checklist, form?.fundraisingStartLocal, form?.fundraisingEndLocal])

  const overviewPanelHasError = useMemo(() => {
    if (attemptedOpen) {
      return Boolean(
        openFieldErrors.name ||
        openFieldErrors.fundraisingStartLocal ||
        openFieldErrors.fundraisingEndLocal ||
        openFieldErrors.team ||
        openFieldErrors.status
      )
    }
    if (attemptedSave) {
      return Boolean(
        fieldErrors.name ||
        fieldErrors.fundraisingStartLocal ||
        fieldErrors.fundraisingEndLocal ||
        fieldErrors.description
      )
    }
    return false
  }, [attemptedOpen, attemptedSave, openFieldErrors, fieldErrors])

  const activeStagingPointId = useMemo(() => {
    const picked = String(stagingSelectId || '').trim()
    if (picked) return picked
    const firstLinked = stagingPoints?.[0]?.id ? String(stagingPoints[0].id) : ''
    return firstLinked
  }, [stagingSelectId, stagingPoints])

  useEffect(() => {
    const id = String(activeStagingPointId || '').trim()
    if (!id) {
      setResponsibleVolunteer({ name: '', phone: '', pointId: '', pointName: '' })
      return
    }

    let cancelled = false
    setLoadingResponsible(true)
    ;(async () => {
      try {
        const detail = await fetchAdminStagingPointDetail(id)
        if (cancelled) return

        const name = String(detail?.contactName || '').trim()
        const phone = String(detail?.contactPhone || '').trim()
        const pointName = String(detail?.name || '').trim()

        setResponsibleVolunteer({ name, phone, pointId: id, pointName })

        // Nếu admin vừa chọn 1 điểm tập kết để link mà điểm đó chưa có volunteer quản lý
        // => thông báo và chuyển qua trang quản lý điểm tập kết để phân công.
        if (String(stagingSelectId || '').trim() === id && !name) {
          pushClientErrors('Điểm tập kết chưa có volunteer quản lý.', [
            {
              id: 'missing_volunteer',
              message: `Điểm "${pointName || '—'}" chưa có volunteer phụ trách. Vui lòng phân công volunteer tại trang Quản lý điểm tập kết.`,
              target: null,
            },
          ])
          navigate('/admin/staging-points')
        }
      } catch {
        if (cancelled) return
        setResponsibleVolunteer({ name: '', phone: '', pointId: id, pointName: '' })
      } finally {
        if (!cancelled) setLoadingResponsible(false)
      }
    })()

    return () => {
      cancelled = true
    }
  }, [activeStagingPointId, stagingSelectId, navigate])

  function pushClientErrors(title, items) {
    const list = (items || [])
      .filter(Boolean)
      .map((it, idx) => {
        if (typeof it === 'string') return { id: `m_${idx}`, message: it, target: null }
        return {
          id: String(it.id || it.key || it.message || idx),
          message: String(it.message || ''),
          target: it.target || null,
        }
      })
      .filter((it) => it.message)
    setClientErrors(list)
    setClientErrorBanner(title || '')
    requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: 'smooth' }))
  }

  function fieldHasErr(fieldKey) {
    return Boolean(
      (attemptedSave && fieldErrors[fieldKey]) ||
      (attemptedOpen && openFieldErrors[fieldKey])
    )
  }

  function fieldInputClass(fieldKey) {
    return fieldHasErr(fieldKey) ? 'is-error' : ''
  }

  function fieldBlockClass(fieldKey) {
    return fieldHasErr(fieldKey) ? 'field is-error-block' : 'field'
  }

  function metaItemClass(...keys) {
    const hasErr = keys.some((key) => attemptedOpen && openFieldErrors[key])
    return `meta-item${hasErr ? ' is-error' : ''}`
  }

  function scrollToFirstFieldError(errors, order) {
    const key = firstErrorFieldKey(errors, order)
    if (!key) return
    scrollToTarget(scrollKeyToTarget(key))
  }

  function scrollToTarget(target) {
    const map = {
      name: nameInputRef,
      schedule: scheduleStartRef,
      status: statusSelectRef,
      needs: needsPanelRef,
      team: teamSectionRef,
      staging: stagingSectionRef,
    }
    const ref = map[target]
    const el = ref?.current
    if (!el) return
    try {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' })
      if (typeof el.focus === 'function') el.focus()
    } catch {
      /* noop */
    }
  }

  function setFieldErr(name, message) {
    setFieldErrors((prev) => ({ ...prev, [name]: message }))
  }

  function clearFieldErr(name) {
    setFieldErrors((prev) => {
      if (!prev[name]) return prev
      const next = { ...prev }
      delete next[name]
      return next
    })
  }

  function openCreateNeed() {
    setNeedSubmitError('')
    setNeedModal({ open: true, mode: 'create', id: '', kind: 'ITEM', name: '', unit: '', qty: '', amount: '' })
  }

  function openEditNeed(row) {
    setNeedSubmitError('')
    const kind = String(row?.kind || 'ITEM').toUpperCase()
    setNeedModal({
      open: true,
      mode: 'edit',
      id: String(row?.id || ''),
      kind,
      name: String(row?.name || ''),
      unit: String(row?.unit || ''),
      qty: row?.qty != null ? String(row.qty) : '',
      amount: row?.amount != null ? String(row.amount) : '',
    })
  }

  function closeNeedModal() {
    if (creatingNeed || updatingNeed) return
    setNeedModal((m) => ({ ...m, open: false }))
    setNeedSubmitError('')
  }

  function needKindMeta(kind) {
    const k = String(kind || '').toUpperCase()
    if (k === 'CASH') return { label: 'Tiền mặt', cls: 'kind-badge cash', icon: 'fa-solid fa-money-bill-wave' }
    if (k === 'ASSET') return { label: 'Phương tiện', cls: 'kind-badge asset', icon: 'fa-solid fa-people-carry-box' }
    return { label: 'Vật phẩm', cls: 'kind-badge item', icon: 'fa-solid fa-box-open' }
  }

  function resolveNeedKindForApi(kind) {
    const k = String(kind || '').trim().toUpperCase()
    if (k === 'ITEM_MISC') return 'ITEM'
    return k
  }

  async function submitNeed() {
    setNeedSubmitError('')
    const kind = resolveNeedKindForApi(needModal.kind)
    const name = String(needModal.name || '').trim()
    const unit = String(needModal.unit || '').trim()
    const qty = needModal.qty === '' ? null : Number(String(needModal.qty).replace(',', '.'))
    const amount = needModal.amount === '' ? null : Number(String(needModal.amount).replace(',', '.'))

    if (!name) {
      setNeedSubmitError('Vui lòng nhập tên nhu cầu.')
      return
    }
    if (kind === 'CASH') {
      if (!amount || amount <= 0) {
        setNeedSubmitError('Vui lòng nhập số tiền mục tiêu (> 0).')
        return
      }
    } else {
      if (!qty || qty <= 0) {
        setNeedSubmitError('Vui lòng nhập số lượng mục tiêu (> 0).')
        return
      }
      if (!unit) {
        setNeedSubmitError('Vui lòng nhập đơn vị.')
        return
      }
    }

    const payload = {
      kind,
      name,
      unit: kind === 'CASH' ? 'đ' : unit,
      qty: kind === 'CASH' ? null : qty,
      amount: kind === 'CASH' ? amount : null,
      note: '',
    }
    try {
      if (needModal.mode === 'edit' && needModal.id) {
        await updateNeed(needModal.id, payload)
      } else {
        await createNeed(payload)
      }
      closeNeedModal()
    } catch (e) {
      setNeedSubmitError(String(e?.message || 'Không thể lưu nhu cầu.'))
    }
  }

  function validateBeforeSave() {
    const errs = []
    const nextFieldErrors = {}
    const pushSaveErr = (message, fieldKey, fieldMessage) => {
      errs.push(message)
      if (fieldKey) nextFieldErrors[fieldKey] = fieldMessage || 'Bắt buộc'
    }
    const name = String(form?.name || '').trim()
    if (!name) {
      pushSaveErr('Vui lòng nhập tên chiến dịch.', 'name', 'Bắt buộc')
    }

    const start = String(form?.fundraisingStartLocal || '').trim()
    const end = String(form?.fundraisingEndLocal || '').trim()
    if (!start || !end) {
      pushSaveErr('Vui lòng chọn đầy đủ thời gian bắt đầu và kết thúc.', null)
      if (!start) nextFieldErrors.fundraisingStartLocal = 'Bắt buộc'
      if (!end) nextFieldErrors.fundraisingEndLocal = 'Bắt buộc'
    } else {
      const s = new Date(start)
      const e = new Date(end)
      if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime())) {
        pushSaveErr('Thời gian không hợp lệ.', null)
        nextFieldErrors.fundraisingStartLocal = 'Không hợp lệ'
        nextFieldErrors.fundraisingEndLocal = 'Không hợp lệ'
      } else if (e <= s) {
        pushSaveErr('Thời gian kết thúc phải sau thời gian bắt đầu.', null)
        nextFieldErrors.fundraisingEndLocal = 'Phải sau thời gian bắt đầu'
      }
    }

    const desc = String(form?.description || '')
    if (desc.length > 2000) {
      pushSaveErr('Mô tả quá dài (tối đa 2000 ký tự).', 'description', 'Quá dài')
    }
    setFieldErrors(nextFieldErrors)
    return { errs, nextFieldErrors }
  }

  async function handleSave() {
    setClientErrors([])
    setClientErrorBanner('')
    setAttemptedSave(true)
    setAttemptedOpen(false)
    setOpenFieldErrors({})
    const { errs, nextFieldErrors } = validateBeforeSave()
    if (errs.length) {
      scrollToFirstFieldError(nextFieldErrors, SAVE_FIELD_SCROLL_ORDER)
      pushClientErrors('Không thể lưu do thiếu/không hợp lệ dữ liệu.', errs)
      return
    }
    try {
      await save()
    } catch {
      /* saveError */
    }
  }

  async function handleOpenClick() {
    setClientErrors([])
    setClientErrorBanner('')
    setAttemptedOpen(true)
    setAttemptedSave(false)

    // Nếu admin đã điền form nhưng chưa Lưu — checklist backend vẫn dùng dữ liệu đã lưu.
    if (!isOpenChecklistOk(checklist) && (!checklist?.hasValidSchedule || !checklist?.hasName)) {
      const { errs: saveErrs } = validateBeforeSave()
      if (saveErrs.length === 0) {
        try {
          await save()
        } catch {
          return
        }
      }
    }

    let activeChecklist = checklist
    try {
      const fresh = await queryClient.fetchQuery({
        queryKey: queryKeys.admin.campaignManageDetail(campaignId),
        queryFn: () => fetchAdminCampaignDetail(campaignId),
      })
      activeChecklist = fresh?.checklist || activeChecklist
    } catch {
      /* giữ checklist hiện tại */
    }

    const { errs, nextOpenErrors, allOk } = buildOpenBlockers(activeChecklist)
    const mergedOpenErrors = mergeOpenScheduleHints(activeChecklist, form, nextOpenErrors)
    if (!allOk) {
      setOpenFieldErrors(mergedOpenErrors)
      scrollToFirstFieldError(mergedOpenErrors, OPEN_FIELD_SCROLL_ORDER)
      pushClientErrors('Chưa thể mở chiến dịch. Vui lòng hoàn thiện các điều kiện sau:', errs)
      return
    }

    try {
      await openCampaign()
      setSuccessOpen(true)
    } catch {
      /* openError */
    }
  }

  async function handlePickCover(e) {
    const f = e.target.files?.[0]
    if (!f) return
    try {
      await uploadCover(f)
    } finally {
      if (coverInputRef.current) coverInputRef.current.value = ''
    }
  }

  async function handleDropCover(file) {
    if (!file) return
    try {
      await uploadCover(file)
    } finally {
      if (coverInputRef.current) coverInputRef.current.value = ''
    }
  }

  async function handleClearCover() {
    await clearCover()
  }

  async function handleLinkStagingPoint() {
    if (!stagingSelectId) return
    await linkStagingPoint(stagingSelectId)
    setStagingSelectId('')
  }

  async function handleUnlinkStagingPoint(id) {
    await unlinkStagingPoint(id)
  }

  function handleSuccessContinue() {
    setSuccessOpen(false)
    if (sendMailAfterOpen) {
      navigate(`/admin/campaigns/${campaignId}/open-mail`)
    }
  }

  if (isClosedView) {
    return <AdminCampaignClosedDetailPage campaignId={campaignId} />
  }

  return (
    <div className="admin-campaign-shell">
      <div className="page">
        <header className="topbar">
          <div>
            <div className="eyebrow">Quản trị chiến dịch</div>
            <h1>{loading ? 'Đang tải…' : campaign?.name || 'Chi tiết chiến dịch'}</h1>
          </div>
          <div className="actions">
            <Link to="/admin/campaigns" className="btn btn-light">
              Quay lại
            </Link>
            <button type="button" className="btn btn-primary-solid" onClick={handleSave} disabled={saving}>
              Lưu thay đổi
            </button>
            <button
              type="button"
              className="btn btn-red"
              disabled={deletingCampaign}
              onClick={() => setConfirmDeleteOpen(true)}
            >
              Xóa chiến dịch
            </button>
          </div>
        </header>

        {error ? <div className="banner-error">{error}</div> : null}
        {clientErrorBanner ? (
          <div className="banner-error" role="alert">
            <strong>{clientErrorBanner}</strong>
            {clientErrors.length ? (
              <ul style={{ margin: '8px 0 0', paddingLeft: 18 }}>
                {clientErrors.map((item) => (
                  <li key={item.id}>
                    {item.target ? (
                      <button
                        type="button"
                        style={{ color: 'inherit', textDecoration: 'underline', background: 'none', border: 0, padding: 0, cursor: 'pointer', textAlign: 'left' }}
                        onClick={() => scrollToTarget(item.target)}
                      >
                        {item.message}
                      </button>
                    ) : (
                      item.message
                    )}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        ) : null}
        {saveError ? <div className="banner-error">{saveError}</div> : null}
        {openError ? <div className="banner-error">{openError}</div> : null}
        {deleteCampaignError ? <div className="banner-error">{deleteCampaignError}</div> : null}
        {uploadCoverError ? <div className="banner-error">{uploadCoverError}</div> : null}
        {clearCoverError ? <div className="banner-error">{clearCoverError}</div> : null}
        {linkStagingPointError ? <div className="banner-error">{linkStagingPointError}</div> : null}
        {unlinkStagingPointError ? <div className="banner-error">{unlinkStagingPointError}</div> : null}
        {setPrimaryCategoryError ? <div className="banner-error">{setPrimaryCategoryError}</div> : null}
        {needsError ? <div className="banner-error">{needsError}</div> : null}
        {createNeedError ? <div className="banner-error">{createNeedError}</div> : null}
        {updateNeedError ? <div className="banner-error">{updateNeedError}</div> : null}
        {deleteNeedError ? <div className="banner-error">{deleteNeedError}</div> : null}

        {!loading && !error ? (
          <section className="layout">
            <div className="stack">
              <div className={overviewPanelHasError ? 'panel is-error' : 'panel'}>
                <h2>Tổng quan chiến dịch</h2>
                <div className="meta-grid meta-grid--overview">
                  <div className="meta-item">
                    <span>Mã chiến dịch</span>
                    <strong>{campaignCodeDisplay}</strong>
                  </div>
                  <div className={`meta-item meta-item--status${attemptedOpen && openFieldErrors.status ? ' is-error' : ''}`} ref={statusSelectRef}>
                    <span>Trạng thái</span>
                    <select
                      className={`${statusSelectClass(status)}${attemptedOpen && openFieldErrors.status ? ' is-error' : ''}`}
                      value={String(status || '')}
                      disabled={saving || loading}
                      onChange={async (e) => {
                        const next = String(e.target.value || '')
                        if (String(next) === String(status || '')) return
                        // Optimistic: show selected option while API runs
                        setForm((f) => ({ ...f, statusPatch: next }))
                        try {
                          await patchStatus(next)
                        } catch {
                          // errors will show in banner via saveError
                        } finally {
                          setForm((f) => ({ ...f, statusPatch: '' }))
                        }
                      }}
                    >
                      <option value={String(status || '')}>
                        {statusLabel}
                      </option>
                      {statusOptions
                        .filter((o) => String(o.value) !== String(status || ''))
                        .map((o) => (
                          <option key={o.value} value={o.value}>
                            {o.label}
                          </option>
                        ))}
                    </select>
                    {attemptedOpen && openFieldErrors.status ? (
                      <div className="field-error" style={{ marginTop: 6 }}>{openFieldErrors.status}</div>
                    ) : null}
                  </div>
                  <div className="meta-item">
                    <span>Yêu cầu gốc</span>
                    <strong>{yeu?.shortId || '—'}</strong>
                  </div>
                  <div className="meta-item">
                    <span>Mục tiêu tổng</span>
                    <strong>{targetMoney}</strong>
                  </div>
                  <div className={metaItemClass('team')} ref={teamSectionRef}>
                    <span>Người phụ trách</span>
                    <strong>
                      {loadingResponsible
                        ? 'Đang tải…'
                        : (responsibleVolunteer.name || '').trim()
                          ? responsibleVolunteer.name
                          : 'Chưa gán volunteer'}
                    </strong>
                    {!loadingResponsible && (responsibleVolunteer.phone || '').trim() ? (
                      <div className="small" style={{ marginTop: 6 }}>
                        {responsibleVolunteer.phone}
                      </div>
                    ) : null}
                    {attemptedOpen && openFieldErrors.team ? (
                      <div className="field-error" style={{ marginTop: 6 }}>
                        {openFieldErrors.team}
                      </div>
                    ) : null}
                  </div>
                  <div className="meta-item">
                    <span>Địa bàn</span>
                    <strong>{campaign?.areaLabel || '—'}</strong>
                  </div>
                  <div className={`meta-item wide${attemptedOpen && openFieldErrors.staging ? ' is-error' : ''}`}>
                    <span>Liên hệ nội bộ</span>
                    <strong>{yeu?.contactLine || 'Chưa có đầu mối liên hệ'}</strong>
                  </div>
                </div>

                <div className="field-grid">
                  <div className={fieldBlockClass('name')}>
                    <label>Tên chiến dịch</label>
                    <input
                      ref={nameInputRef}
                      className={fieldInputClass('name')}
                      value={form.name}
                      onChange={(e) => {
                        const v = e.target.value
                        setForm((f) => ({ ...f, name: v }))
                        if (attemptedSave && String(v || '').trim()) clearFieldErr('name')
                        if (attemptedOpen && String(v || '').trim()) setOpenFieldErrors((p) => ({ ...p, name: undefined }))
                      }}
                    />
                    {fieldHasErr('name') ? <div className="field-error">{fieldErrors.name || openFieldErrors.name}</div> : null}
                  </div>
                  <div className="field">
                    <label>Địa chỉ</label>
                    <input value={campaign?.areaLabel || ''} readOnly />
                  </div>
                  <div className="field" style={{ gridColumn: '1 / -1' }}>
                    <label>Danh mục</label>
                    <select
                      value={campaign?.primaryCategoryId ? String(campaign.primaryCategoryId) : ''}
                      disabled={settingPrimaryCategory || loading}
                      onChange={async (e) => {
                        const next = String(e.target.value || '').trim()
                        try {
                          await setPrimaryCategory(next || null)
                        } catch {
                          /* setPrimaryCategoryError */
                        }
                      }}
                    >
                      <option value="">— Chọn danh mục —</option>
                      {(categoryOptions || []).map((o) => (
                        <option key={String(o.id)} value={String(o.id)}>
                          {o.name}
                        </option>
                      ))}
                    </select>
                    <div className="small">
                      {campaign?.categoryLabel ? `Hiện tại: ${campaign.categoryLabel}` : 'Chưa phân loại'}
                    </div>
                  </div>
                  <div className={fieldBlockClass('fundraisingStartLocal')}>
                    <label>Bắt đầu</label>
                    <input
                      ref={scheduleStartRef}
                      type="datetime-local"
                      className={fieldInputClass('fundraisingStartLocal')}
                      value={form.fundraisingStartLocal}
                      onChange={(e) => {
                        const v = e.target.value
                        setForm((f) => ({ ...f, fundraisingStartLocal: v }))
                        if (attemptedSave && v) clearFieldErr('fundraisingStartLocal')
                        if (attemptedOpen && v) setOpenFieldErrors((p) => ({ ...p, fundraisingStartLocal: undefined }))
                      }}
                    />
                    {fieldHasErr('fundraisingStartLocal') ? (
                      <div className="field-error">{fieldErrors.fundraisingStartLocal || openFieldErrors.fundraisingStartLocal}</div>
                    ) : null}
                  </div>
                  <div className={fieldBlockClass('fundraisingEndLocal')}>
                    <label>Kết thúc</label>
                    <input
                      ref={scheduleEndRef}
                      type="datetime-local"
                      className={fieldInputClass('fundraisingEndLocal')}
                      value={form.fundraisingEndLocal}
                      onChange={(e) => {
                        const v = e.target.value
                        setForm((f) => ({ ...f, fundraisingEndLocal: v }))
                        if (attemptedSave && v) clearFieldErr('fundraisingEndLocal')
                        if (attemptedOpen && v) setOpenFieldErrors((p) => ({ ...p, fundraisingEndLocal: undefined }))
                      }}
                    />
                    {fieldHasErr('fundraisingEndLocal') ? (
                      <div className="field-error">{fieldErrors.fundraisingEndLocal || openFieldErrors.fundraisingEndLocal}</div>
                    ) : null}
                  </div>
                  <div className={fieldBlockClass('description')} style={{ gridColumn: '1 / -1' }}>
                    <label>Mô tả ngắn</label>
                    <textarea
                      rows={3}
                      className={fieldInputClass('description')}
                      value={form.description}
                      onChange={(e) => {
                        const v = e.target.value
                        setForm((f) => ({ ...f, description: v }))
                        if (attemptedSave && String(v || '').length <= 2000) clearFieldErr('description')
                      }}
                    />
                    {fieldHasErr('description') ? (
                      <div className="field-error">{fieldErrors.description}</div>
                    ) : null}
                  </div>
                </div>
              </div>

              <div className="cover-needs-row">
                <div className="panel cover-panel">
                  <h2>Ảnh chiến dịch</h2>
                  <div className="small" style={{ marginTop: -6, marginBottom: 8 }}>
                    Hiển thị ở danh sách chiến dịch.
                  </div>
                  <div className="cover-upload-box cover-upload-box--compact">
                    <div className="field">
                    <div
                      className={[
                        'cover-dropzone',
                        resolveMediaUrl(campaign?.coverImageUrl) ? 'has-image' : 'is-empty',
                        coverDragOver ? 'is-dragover' : '',
                        uploadingCover ? 'is-uploading' : '',
                      ]
                        .filter(Boolean)
                        .join(' ')}
                      role="button"
                      tabIndex={0}
                      onClick={() => coverInputRef.current?.click?.()}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') coverInputRef.current?.click?.()
                      }}
                      onDragEnter={(e) => {
                        e.preventDefault()
                        e.stopPropagation()
                        setCoverDragOver(true)
                      }}
                      onDragOver={(e) => {
                        e.preventDefault()
                        e.stopPropagation()
                        setCoverDragOver(true)
                      }}
                      onDragLeave={(e) => {
                        e.preventDefault()
                        e.stopPropagation()
                        setCoverDragOver(false)
                      }}
                      onDrop={async (e) => {
                        e.preventDefault()
                        e.stopPropagation()
                        setCoverDragOver(false)
                        const f = e.dataTransfer?.files?.[0]
                        if (!f) return
                        await handleDropCover(f)
                      }}
                    >
                      <input
                        ref={coverInputRef}
                        className="cover-dropzone-input"
                        type="file"
                        accept="image/*"
                        disabled={uploadingCover || clearingCover}
                        onChange={handlePickCover}
                      />

                      {resolveMediaUrl(campaign?.coverImageUrl) ? (
                        <>
                          <img className="cover-dropzone-image" src={resolveMediaUrl(campaign?.coverImageUrl)} alt="Ảnh chiến dịch" />
                          <div className="cover-dropzone-actions" onClick={(e) => e.stopPropagation()}>
                            <button
                              type="button"
                              className="cover-dropzone-icon-btn"
                              aria-label="Đổi ảnh"
                              disabled={uploadingCover || clearingCover}
                              onClick={() => coverInputRef.current?.click?.()}
                            >
                              <i className="fa-solid fa-pen" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              className="cover-dropzone-icon-btn danger"
                              aria-label="Xóa ảnh"
                              disabled={uploadingCover || clearingCover}
                              onClick={handleClearCover}
                            >
                              <i className="fa-solid fa-trash" aria-hidden="true" />
                            </button>
                          </div>
                        </>
                      ) : (
                        <div className="cover-dropzone-empty">
                          <div className="cover-dropzone-icon" aria-hidden="true">
                            <i className="fa-solid fa-cloud-arrow-up" />
                          </div>
                          <div className="cover-dropzone-text">
                            <strong>Kéo thả ảnh vào đây, hoặc bấm để tải lên</strong>
                            <div className="cover-dropzone-note">Khuyến nghị ảnh ngang tỷ lệ 16:9, dưới 3MB.</div>
                          </div>
                        </div>
                      )}

                      {uploadingCover ? (
                        <div className="cover-dropzone-loading" aria-label="Đang tải ảnh">
                          <div className="cover-dropzone-spinner" aria-hidden="true" />
                        </div>
                      ) : null}
                    </div>
                  </div>
                </div>
              </div>

              <div className={attemptedOpen && openFieldErrors.needs ? 'panel is-error' : 'panel'} ref={needsPanelRef}>
                <h2>Mục tiêu & hạng mục ưu tiên</h2>
                {attemptedOpen && openFieldErrors.needs ? (
                  <div className="field-error" style={{ marginBottom: 10 }}>
                    {openFieldErrors.needs}
                  </div>
                ) : null}
                <div className="need-toolbar">
                  <div className="small">Khai báo các nguồn lực tài chính, vật phẩm và nhân sự cần thiết cho chiến dịch này.</div>
                  <button type="button" className="btn btn-primary-solid btn-sm" onClick={openCreateNeed} disabled={needsLoading || creatingNeed || updatingNeed}>
                    Thêm nhu cầu
                  </button>
                </div>
                <div className="list">
                  {needsLoading ? (
                    <div className="small">Đang tải nhu cầu…</div>
                  ) : needs.length ? (
                    needs.map((n) => {
                      const meta = needKindMeta(n.kind)
                      const valueText =
                        String(n.kind || '').toUpperCase() === 'CASH'
                          ? formatMoneyVnd(n.amount)
                          : `${Number(n.qty || 0).toLocaleString('vi-VN')} ${n.unit || ''}`
                      const open = String(needActionMenuId || '') === String(n.id || '')
                      return (
                        <div key={n.id} className="need-row">
                          <div className="need-main">
                            <div className="need-title">
                              <span className={meta.cls}>
                                <i className={meta.icon} aria-hidden="true" />
                                {meta.label}
                              </span>
                              <strong className="need-name">{n.name}</strong>
                            </div>
                            {String(n.note || '').trim() ? <div className="need-note">{n.note}</div> : null}
                          </div>

                          <div className="need-value">
                            <div className="need-value-label">Yêu cầu</div>
                            <div className="need-value-strong">{valueText}</div>
                          </div>

                          <div className="need-actions">
                            <button
                              type="button"
                              className="need-kebab"
                              aria-label="Thao tác"
                              onClick={() => setNeedActionMenuId((cur) => (String(cur) === String(n.id) ? '' : String(n.id)))}
                            >
                              <i className="fa-solid fa-ellipsis-vertical" aria-hidden="true" />
                            </button>
                            {open ? (
                              <div className="need-menu" role="menu">
                                <button
                                  type="button"
                                  className="need-menu-item"
                                  role="menuitem"
                                  onClick={() => {
                                    setNeedActionMenuId('')
                                    openEditNeed(n)
                                  }}
                                  disabled={creatingNeed || updatingNeed || deletingNeed}
                                >
                                  <i className="fa-solid fa-pen" aria-hidden="true" />
                                  Sửa
                                </button>
                                <button
                                  type="button"
                                  className="need-menu-item danger"
                                  role="menuitem"
                                  onClick={async () => {
                                    setNeedActionMenuId('')
                                    if (!window.confirm('Xóa nhu cầu này?')) return
                                    try {
                                      await deleteNeed(String(n.id))
                                    } catch {
                                      /* deleteNeedError */
                                    }
                                  }}
                                  disabled={creatingNeed || updatingNeed || deletingNeed}
                                >
                                  <i className="fa-solid fa-trash" aria-hidden="true" />
                                  Xóa
                                </button>
                              </div>
                            ) : null}
                          </div>
                        </div>
                      )
                    })
                  ) : (
                    <div className="small">Chưa có hạng mục nhu cầu. Hãy bấm “Thêm nhu cầu”.</div>
                  )}
                </div>
              </div>
              </div>

              <div className={attemptedOpen && openFieldErrors.staging ? 'panel is-error' : 'panel'}>
                <h2>Điểm tập kết</h2>
                <div className="small" style={{ marginTop: -6, marginBottom: 8 }}>
                  Liên kết các điểm tập kết phục vụ chiến dịch này.
                </div>
                <div className="meta-grid">
                  <div className="meta-item wide">
                    <span>Điểm tập kết</span>
                    <strong>
                      {campaign?.stagingPointCount ?? stagingPoints.length ?? 0} điểm tập kết
                    </strong>
                    <div ref={stagingSectionRef} />
                    {attemptedOpen && openFieldErrors.staging ? (
                      <div className="field-error" style={{ marginTop: 6 }}>
                        {openFieldErrors.staging}
                      </div>
                    ) : null}
                    <div className="field-grid" style={{ marginTop: 10 }}>
                      <div className="field" style={{ gridColumn: '1 / -1' }}>
                        <label>Liên kết điểm tập kết</label>
                        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) auto', gap: 10 }}>
                          <select
                            className={attemptedOpen && openFieldErrors.staging ? 'is-error' : ''}
                            value={stagingSelectId}
                            onChange={(e) => setStagingSelectId(e.target.value)}
                          >
                            <option value="">— Chọn điểm tập kết —</option>
                            {stagingPointOptions
                              .map((o) => (
                                <option key={o.id} value={o.id} disabled={o.assignedToThisCampaign}>
                                  {o.name} — {o.addressText || '—'}
                                  {o.campaignName ? ` (đang liên kết: ${o.campaignName})` : ''}
                                </option>
                              ))}
                          </select>
                          <button
                            type="button"
                            className="btn btn-primary-solid btn-sm"
                            disabled={
                              !stagingSelectId ||
                              linkingStagingPoint ||
                              unlinkingStagingPoint ||
                              false
                            }
                            onClick={handleLinkStagingPoint}
                          >
                            Liên kết
                          </button>
                        </div>
                      </div>
                    </div>
                    <div className="list" style={{ marginTop: 10 }}>
                      {stagingPoints.length ? (
                        stagingPoints.map((p) => (
                          <div key={p.id} className="item" style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
                            <div>
                              <strong>{p.name}</strong>
                              <div className="small">{p.addressText || '—'}</div>
                            </div>
                            <button
                              type="button"
                              className="btn btn-light btn-sm"
                              disabled={unlinkingStagingPoint || linkingStagingPoint}
                              onClick={() => handleUnlinkStagingPoint(p.id)}
                            >
                              Gỡ
                            </button>
                          </div>
                        ))
                      ) : (
                        <div className="small">Chưa liên kết điểm tập kết.</div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="page-end-actions page-end-actions--right">
                {!isOpen ? (
                  <button
                    type="button"
                    className="btn btn-primary-solid"
                    onClick={handleOpenClick}
                    disabled={opening}
                  >
                    Mở chiến dịch
                  </button>
                ) : null}
                <Link className="btn btn-light" to={`/campaigns/${campaignId}`} target="_blank" rel="noreferrer">
                  Xem trang công khai
                </Link>
                {isOpen ? (
                  <Link className="btn btn-amber" to={`/admin/campaigns/${campaignId}/open-mail`}>
                    Gửi email thông báo mở chiến dịch
                  </Link>
                ) : null}
              </div>
            </div>
          </section>
        ) : null}
      </div>

      <AdminCampaignOpenSuccessModal
        open={successOpen}
        campaignName={campaign?.name}
        requestCode={yeu?.shortId}
        sendMailAfterOpen={sendMailAfterOpen}
        onToggleSendMail={() => setSendMailAfterOpen((v) => !v)}
        onClose={() => setSuccessOpen(false)}
        onContinue={handleSuccessContinue}
      />

      {confirmDeleteOpen ? (
        <div
          className="modal-backdrop show"
          role="presentation"
          onClick={() => (deletingCampaign ? null : setConfirmDeleteOpen(false))}
        >
          <div className="success-modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <h2 className="success-title" style={{ fontSize: 22, marginBottom: 10 }}>
              Xóa chiến dịch?
            </h2>
            <p className="success-meta" style={{ textAlign: 'left' }}>
              Thao tác này sẽ xóa chiến dịch <strong>{campaign?.name || '—'}</strong> và dữ liệu liên quan.
            </p>
            <div className="success-divider" />
            <div className="page-end-actions" style={{ marginTop: 0, maxWidth: 'none' }}>
              <button
                type="button"
                className="btn btn-light"
                disabled={deletingCampaign}
                onClick={() => setConfirmDeleteOpen(false)}
              >
                Hủy
              </button>
              <button
                type="button"
                className="btn btn-red"
                disabled={deletingCampaign}
                onClick={async () => {
                  try {
                    await deleteCampaign()
                    setConfirmDeleteOpen(false)
                    navigate('/admin/campaigns')
                  } catch {
                    /* deleteCampaignError */
                  }
                }}
              >
                {deletingCampaign ? 'Đang xóa…' : 'Xóa'}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {needModal.open ? (
        <div className="modal-backdrop show" role="presentation" onClick={closeNeedModal}>
          <div className="modal modal--need" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <div className="section-head" style={{ marginBottom: 10 }}>
              <div>
                <h2 style={{ margin: 0 }}>{needModal.mode === 'edit' ? 'Sửa nhu cầu' : 'Thêm nhu cầu'}</h2>
              </div>
            </div>

            {needSubmitError ? <div className="banner-error">{needSubmitError}</div> : null}

            <div className="field-grid">
              <div className="field">
                <label>Loại nhu cầu</label>
                <select value={needModal.kind} onChange={(e) => setNeedModal((m) => ({ ...m, kind: e.target.value }))}>
                  <option value="ITEM">Vật phẩm</option>
                  <option value="ITEM_MISC">Khác</option>
                  <option value="ASSET">Phương tiện</option>
                  <option value="CASH">Tiền mặt</option>
                </select>
              </div>
              {String(needModal.kind).toUpperCase() === 'CASH' ? (
                <>
                  <div className="field">
                    <label>Tên nhu cầu</label>
                    <input value={needModal.name} onChange={(e) => setNeedModal((m) => ({ ...m, name: e.target.value }))} />
                  </div>
                  <div className="field">
                    <label>Số tiền mục tiêu (đ)</label>
                    <input
                      type="number"
                      min={0}
                      value={needModal.amount}
                      onChange={(e) => setNeedModal((m) => ({ ...m, amount: e.target.value }))}
                    />
                  </div>
                </>
              ) : (
                <>
                  <div className="field" style={{ gridColumn: '1 / -1' }}>
                    <label>Tên nhu cầu</label>
                    <input value={needModal.name} onChange={(e) => setNeedModal((m) => ({ ...m, name: e.target.value }))} />
                  </div>
                  <div className="field">
                    <label>Số lượng mục tiêu</label>
                    <input
                      type="number"
                      min={0}
                      value={needModal.qty}
                      onChange={(e) => setNeedModal((m) => ({ ...m, qty: e.target.value }))}
                    />
                  </div>
                  <div className="field">
                    <label>Đơn vị</label>
                    <input value={needModal.unit} onChange={(e) => setNeedModal((m) => ({ ...m, unit: e.target.value }))} />
                  </div>
                </>
              )}
            </div>

            <div className="page-end-actions" style={{ marginTop: 16 }}>
              <button type="button" className="btn btn-light" onClick={closeNeedModal} disabled={creatingNeed || updatingNeed}>
                Hủy
              </button>
              <button type="button" className="btn btn-primary-solid" onClick={submitNeed} disabled={creatingNeed || updatingNeed}>
                {creatingNeed || updatingNeed ? 'Đang lưu…' : 'Lưu'}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
