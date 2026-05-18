import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useLocation, useNavigate, useParams } from 'react-router-dom'

import {
  createAdminReliefRequest,
  fetchAdminReliefRequestDetail,
  updateAdminReliefRequest,
} from '../../../features/admin/requests/api/adminReliefRequestsApi'
import {
  fetchVolunteerVerificationReliefEditDetail,
  patchVolunteerVerificationReliefEdit,
} from '../../../features/volunteer-verification/api/volunteerVerificationApi'
import {
  geocodeGeoapifySearch,
  isGeoapifyConfigured,
  searchGeoapifyAutocomplete,
} from '../../../features/relief-request/utils/geoapifyAddress'
import AdminRequestModuleTopbar from '../../../features/admin/requests/components/module/AdminRequestModuleTopbar'
import {
  exceedsNeedAmountLimit,
  exceedsNeedQtyLimit,
  parseNeedNumericValue,
  sanitizeNeedNumericInput,
} from '../../../features/admin/requests/utils/needNumericLimits'
import { queryKeys } from '../../../features/common/queryKeys'
import { RELIEF_REQUEST_STATUS } from '../../../features/common/constants/reliefRequestStatus'
import '../../../features/admin/donations/styles/adminDonations.css'
import '../../../features/admin/requests/styles/adminRequestModule.css'

const EMPTY_NEED = { kind: 'CASH', name: '', unit: 'VNĐ', qty: '', amount: '', note: '' }
const LOCKED = ['VERIFIED', 'REJECTED', 'CONVERTED_TO_CAMPAIGN', 'CLOSED']
const SOURCE_OPTIONS = [
  { value: 'HOTLINE', label: 'Hotline' },
  { value: 'WALK_IN', label: 'Tiếp nhận trực tiếp' },
  { value: 'AUTHORITY', label: 'Đầu mối địa phương' },
  { value: 'VOLUNTEER', label: 'Tình nguyện viên' },
  { value: 'MANUAL', label: 'Admin nhập tay' },
]
const SENDER_OPTIONS = [
  { value: 'INDIVIDUAL', label: 'Cá nhân' },
  { value: 'ORGANIZATION', label: 'Tổ chức' },
  { value: 'AUTHORITY', label: 'Chính quyền địa phương' },
  { value: 'VOLUNTEER', label: 'Tình nguyện viên' },
]
const DISPLAY_OPTIONS = [
  { value: 'PUBLIC', label: 'Công khai yêu cầu' },
  { value: 'LIMITED', label: 'Giới hạn thông tin nhạy cảm' },
  { value: 'PRIVATE', label: 'Riêng tư' },
]
const SEVERITY_OPTIONS = [
  { value: 'CRITICAL', label: 'Đặc biệt khẩn' },
  { value: 'HIGH', label: 'Cao' },
  { value: 'MEDIUM', label: 'Vừa' },
  { value: 'LOW', label: 'Thấp' },
]
const NEED_KIND_OPTIONS = [
  { value: 'CASH', label: 'Tiền mặt (CASH)' },
  { value: 'ITEM', label: 'Hiện vật (ITEM)' },
  { value: 'SERVICE', label: 'Dịch vụ (SERVICE)' },
  { value: 'ASSET', label: 'Tài sản (ASSET)' },
]
const INCIDENT_OPTIONS = [
  { value: '', label: 'Chọn loại tình huống' },
  { value: 'thien_tai', label: 'Thiên tai' },
  { value: 'lu_lut', label: 'Lũ lụt / ngập' },
  { value: 'sat_lo', label: 'Sạt lở' },
  { value: 'hoa_hoan', label: 'Hỏa hoạn' },
  { value: 'y_te', label: 'Y tế khẩn cấp' },
  { value: 'khac', label: 'Khác' },
]
const VULNERABLE_OPTIONS = [
  { value: 'tre_em', label: 'Trẻ em' },
  { value: 'nguoi_gia', label: 'Người cao tuổi' },
  { value: 'phu_nu_mang_thai', label: 'Phụ nữ mang thai' },
  { value: 'nguoi_khuyet_tat', label: 'Người khuyết tật' },
  { value: 'ho_ngheo', label: 'Hộ khó khăn' },
]
const VN_BOUNDS = {
  minLat: 8.18,
  maxLat: 23.39,
  minLng: 102.14,
  maxLng: 109.47,
}

function toNeedDraft(need) {
  return {
    kind: need?.kind || 'CASH',
    name: need?.name || '',
    unit: need?.unit || (need?.kind === 'CASH' ? 'VNĐ' : ''),
    qty: need?.qty != null ? String(need.qty) : '',
    amount: need?.amount != null ? String(need.amount) : '',
    note: need?.note || '',
  }
}

function toPayloadNeed(need) {
  const kind = String(need.kind || '').toUpperCase()
  const qty = parseNeedNumericValue(need.qty)
  const amount = parseNeedNumericValue(need.amount)
  return {
    kind,
    name: String(need.name || '').trim(),
    unit: kind === 'CASH' ? 'VNĐ' : String(need.unit || '').trim(),
    qty: kind === 'CASH' ? null : qty,
    amount: kind === 'CASH' ? amount : null,
    note: String(need.note || '').trim(),
  }
}

export default function AdminReliefRequestFormPage() {
  const { requestId } = useParams()
  const location = useLocation()
  const isVolunteerVerifierEdit = /\/volunteer\/verification\/[^/]+\/edit\/?$/.test(location.pathname)
  const isEdit = Boolean(requestId)
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [form, setForm] = useState({
    sourceChannel: 'MANUAL',
    senderType: 'INDIVIDUAL',
    displayLevel: 'PUBLIC',
    contactName: '',
    contactPhone: '',
    contactEmail: '',
    contactAddress: '',
    contactNote: '',
    title: '',
    description: '',
    severity: 'MEDIUM',
    incidentType: '',
    addressText: '',
    lat: '',
    lng: '',
    affectedPeople: '',
    households: '',
    urgent: false,
    vulnerableGroups: [],
    locationNote: '',
    deadline: '',
    initialStatus: 'DRAFT',
    evidence: { imageNames: [], docNames: [], note: '' },
    needs: [EMPTY_NEED],
    editReasonType: 'STANDARDIZE',
    editReasonNote: 'Cập nhật bởi admin',
    editedBy: 'admin',
  })
  const [errors, setErrors] = useState({})
  const [dirty, setDirty] = useState(false)
  const [docUrlDraft, setDocUrlDraft] = useState('')
  const [geocodeLoading, setGeocodeLoading] = useState(false)
  const [geocodeMessage, setGeocodeMessage] = useState('')
  const [selectedAddressLabel, setSelectedAddressLabel] = useState('')
  const [addressSuggestions, setAddressSuggestions] = useState([])
  const [suggestionIndex, setSuggestionIndex] = useState(-1)
  const [suggestLoading, setSuggestLoading] = useState(false)
  const [removeNeedDialog, setRemoveNeedDialog] = useState({ open: false, index: -1 })
  const [saveSuccessAt, setSaveSuccessAt] = useState('')
  const suggestAbortRef = useRef(null)
  const suggestDebounceRef = useRef(null)
  const blurCloseTimerRef = useRef(null)

  const detailQuery = useQuery({
    queryKey: isVolunteerVerifierEdit
      ? queryKeys.volunteer.verificationReliefEdit(requestId)
      : queryKeys.admin.requestDetail(requestId),
    queryFn: () => (isVolunteerVerifierEdit
      ? fetchVolunteerVerificationReliefEditDetail(requestId)
      : fetchAdminReliefRequestDetail(requestId)),
    enabled: isEdit,
  })

  useEffect(() => {
    if (!isEdit || !detailQuery.data) return
    const detail = detailQuery.data
    setForm({
      sourceChannel: detail.sourceChannel || 'MANUAL',
      senderType: String(detail.senderType || 'INDIVIDUAL').toUpperCase(),
      displayLevel: String(detail.displayLevel || 'PUBLIC').toUpperCase(),
      contactName: detail.requesterName || '',
      contactPhone: detail.contactPhone || '',
      contactEmail: detail.contactEmail || '',
      contactAddress: detail.contactAddress || '',
      contactNote: detail.contactNote || '',
      title: detail.title || '',
      description: detail.description || '',
      severity: detail.severity || 'MEDIUM',
      incidentType: detail.incidentType || '',
      addressText: detail.addressText || '',
      lat: detail.lat != null ? String(detail.lat) : '',
      lng: detail.lng != null ? String(detail.lng) : '',
      affectedPeople: detail.affectedPeople != null ? String(detail.affectedPeople) : '',
      households: detail.households != null ? String(detail.households) : '',
      urgent: Boolean(detail.isSos),
      vulnerableGroups: Array.isArray(detail.vulnerableGroups) ? detail.vulnerableGroups : [],
      locationNote: detail.locationNote || '',
      deadline: detail.deadline || '',
      initialStatus: detail.status || 'SUBMITTED',
      evidence: {
        imageNames: (detail.evidence || []).filter((f) => String(f.mimeType || '').startsWith('image')).map((f) => f.fileName || f.fileUrl),
        docNames: (detail.evidence || []).filter((f) => !String(f.mimeType || '').startsWith('image')).map((f) => f.fileName || f.fileUrl),
        note: '',
      },
      needs: (detail.needs || []).length ? detail.needs.map(toNeedDraft) : [EMPTY_NEED],
      editReasonType: 'STANDARDIZE',
      editReasonNote: isVolunteerVerifierEdit ? 'Cập nhật khi xác minh hiện trường' : 'Cập nhật bởi admin',
      editedBy: isVolunteerVerifierEdit ? 'volunteer_verifier' : 'admin',
    })
    setDirty(false)
    setSaveSuccessAt('')
  }, [isEdit, detailQuery.data, isVolunteerVerifierEdit])

  useEffect(() => {
    const handler = (event) => {
      if (!dirty) return
      event.preventDefault()
      event.returnValue = ''
    }
    window.addEventListener('beforeunload', handler)
    return () => window.removeEventListener('beforeunload', handler)
  }, [dirty])

  useEffect(() => {
    return () => {
      suggestAbortRef.current?.abort()
      if (suggestDebounceRef.current) window.clearTimeout(suggestDebounceRef.current)
      if (blurCloseTimerRef.current) window.clearTimeout(blurCloseTimerRef.current)
    }
  }, [])

  useEffect(() => {
    if (!removeNeedDialog.open) return undefined
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setRemoveNeedDialog({ open: false, index: -1 })
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [removeNeedDialog.open])

  const lockedMessage = useMemo(() => {
    const st = String(detailQuery.data?.status || '').toUpperCase()
    if (!isEdit) return ''
    if (!LOCKED.includes(st)) return ''
    return 'Hồ sơ đã kết luận/đóng, chỉ nên xem lịch sử. Không thể chỉnh sửa dữ liệu gốc.'
  }, [isEdit, detailQuery.data?.status])

  const mutation = useMutation({
    mutationFn: async ({ actionMode, payload }) => {
      const finalPayload = payload || buildPayload(form, actionMode)
      if (isEdit) {
        return isVolunteerVerifierEdit
          ? patchVolunteerVerificationReliefEdit(requestId, finalPayload)
          : updateAdminReliefRequest(requestId, finalPayload)
      }
      return createAdminReliefRequest(finalPayload)
    },
    onSuccess: async (result) => {
      await queryClient.invalidateQueries({ queryKey: ['admin', 'requests'] })
      if (isEdit) {
        await queryClient.invalidateQueries({ queryKey: queryKeys.admin.requestDetail(requestId) })
        if (isVolunteerVerifierEdit) {
          await queryClient.invalidateQueries({ queryKey: queryKeys.volunteer.verificationDetail(requestId) })
          await queryClient.invalidateQueries({ queryKey: queryKeys.volunteer.verificationReliefEdit(requestId) })
          await queryClient.invalidateQueries({ queryKey: ['volunteer', 'verification', 'list'] })
        }
        setSaveSuccessAt(new Date().toLocaleString('vi-VN'))
        setDirty(false)
        return
      }
      const nextId = result?.id || requestId
      setDirty(false)
      if (nextId) {
        navigate(`/admin/requests/${nextId}`)
      } else {
        navigate('/admin/requests')
      }
    },
  })

  function setField(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }))
    setDirty(true)
  }

  function setNeed(index, key, value) {
    setForm((prev) => {
      const next = [...prev.needs]
      next[index] = { ...next[index], [key]: value }
      return { ...prev, needs: next }
    })
    setDirty(true)
  }

  function addNeed() {
    setForm((prev) => ({ ...prev, needs: [...prev.needs, { ...EMPTY_NEED }] }))
    setDirty(true)
  }

  function removeNeed(index) {
    setForm((prev) => {
      const next = [...prev.needs]
      next.splice(index, 1)
      return { ...prev, needs: next.length ? next : [{ ...EMPTY_NEED }] }
    })
    setDirty(true)
  }

  function openRemoveNeedDialog(index) {
    setRemoveNeedDialog({ open: true, index })
  }

  function closeRemoveNeedDialog() {
    setRemoveNeedDialog({ open: false, index: -1 })
  }

  function confirmRemoveNeed() {
    if (!removeNeedDialog.open || removeNeedDialog.index < 0) return
    removeNeed(removeNeedDialog.index)
    closeRemoveNeedDialog()
  }

  function pickEvidenceFiles(type, fileList) {
    const values = Array.from(fileList || [])
      .map((file) => String(file?.name || '').trim())
      .filter(Boolean)
    if (!values.length) return
    setForm((prev) => ({
      ...prev,
      evidence: {
        ...prev.evidence,
        imageNames: type === 'image' ? [...prev.evidence.imageNames, ...values] : prev.evidence.imageNames,
        docNames: type === 'doc' ? [...prev.evidence.docNames, ...values] : prev.evidence.docNames,
      },
    }))
    setDirty(true)
  }

  function handlePickEvidenceImages(event) {
    pickEvidenceFiles('image', event.target.files)
    event.target.value = ''
  }

  function handlePickEvidenceDocs(event) {
    pickEvidenceFiles('doc', event.target.files)
    event.target.value = ''
  }

  function addEvidenceDocUrl() {
    const value = String(docUrlDraft || '').trim()
    if (!value) return
    setForm((prev) => ({
      ...prev,
      evidence: {
        ...prev.evidence,
        docNames: [...prev.evidence.docNames, value],
      },
    }))
    setDocUrlDraft('')
    setDirty(true)
  }

  function removeEvidence(type, index) {
    setForm((prev) => {
      const list = type === 'image' ? [...prev.evidence.imageNames] : [...prev.evidence.docNames]
      list.splice(index, 1)
      return {
        ...prev,
        evidence: {
          ...prev.evidence,
          imageNames: type === 'image' ? list : prev.evidence.imageNames,
          docNames: type === 'doc' ? list : prev.evidence.docNames,
        },
      }
    })
    setDirty(true)
  }

  function submit(actionMode) {
    const nextErrors = validate(form, isEdit)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return
    if (lockedMessage) return
    const fullPayload = buildPayload(form, actionMode)
    if (isEdit) {
      const baseline = toPayloadFromDetail(detailQuery.data)
      const delta = buildDeltaPayload(fullPayload, baseline)
      const changedKeys = Object.keys(delta)
      if (!changedKeys.length) {
        setSaveSuccessAt(new Date().toLocaleString('vi-VN'))
        return
      }
      mutation.mutate({ actionMode, payload: delta })
      return
    }
    mutation.mutate({ actionMode, payload: fullPayload })
  }

  const latNum = Number(form.lat)
  const lngNum = Number(form.lng)
  const hasMapPoint = Number.isFinite(latNum) && Number.isFinite(lngNum)

  const applySuggestion = useCallback((s) => {
    if (!s) return
    setForm((prev) => ({
      ...prev,
      addressText: s.label,
      lat: Number(s.lat).toFixed(7),
      lng: Number(s.lng).toFixed(7),
    }))
    setDirty(true)
    setSelectedAddressLabel(String(s.label || '').trim())
    setAddressSuggestions([])
    setSuggestionIndex(-1)
      setGeocodeMessage('Đã chọn từ gợi ý. Có thể chỉnh trên bản đồ nếu cần.')
  }, [])

  useEffect(() => {
    const q = String(form.addressText || '').trim()
    if (hasMapPoint && selectedAddressLabel && q === selectedAddressLabel) {
      setAddressSuggestions([])
      setSuggestionIndex(-1)
      setSuggestLoading(false)
      return undefined
    }
    if (q.length < 3 || !isGeoapifyConfigured()) {
      setAddressSuggestions([])
      setSuggestionIndex(-1)
      setSuggestLoading(false)
      return undefined
    }

    if (suggestDebounceRef.current) window.clearTimeout(suggestDebounceRef.current)
    suggestDebounceRef.current = window.setTimeout(() => {
      suggestAbortRef.current?.abort()
      const ac = new AbortController()
      suggestAbortRef.current = ac
      setAddressSuggestions([])
      setSuggestLoading(true)
      searchGeoapifyAutocomplete(q, {
        signal: ac.signal,
        limit: 8,
        biasLat: hasMapPoint ? latNum : undefined,
        biasLng: hasMapPoint ? lngNum : undefined,
      })
        .then((list) => {
          if (!ac.signal.aborted) {
            setAddressSuggestions(list)
            setSuggestionIndex(-1)
          }
        })
        .catch((err) => {
          if (err.name !== 'AbortError') setAddressSuggestions([])
        })
        .finally(() => {
          if (!ac.signal.aborted) setSuggestLoading(false)
        })
    }, 280)

    return () => {
      if (suggestDebounceRef.current) window.clearTimeout(suggestDebounceRef.current)
    }
  }, [form.addressText, hasMapPoint, latNum, lngNum, selectedAddressLabel])

  async function handleGeocodeFromAddress() {
    const addr = String(form.addressText || '').trim()
    setGeocodeMessage('')
    if (addr.length < 3) {
      setGeocodeMessage('Nhập rõ địa chỉ rồi thử lại.')
      return
    }
    if (!isGeoapifyConfigured()) {
      setGeocodeMessage('Chưa cấu hình Geoapify API key để ghim địa chỉ tự động.')
      return
    }
    setGeocodeLoading(true)
    try {
      const point = await geocodeGeoapifySearch(addr, {
        biasLat: hasMapPoint ? latNum : undefined,
        biasLng: hasMapPoint ? lngNum : undefined,
      })
      if (!point) {
        setGeocodeMessage('Không tìm thấy vị trí. Thử ghi rõ xã/phường, quận/huyện, tỉnh.')
        return
      }
      setField('addressText', point.formatted)
      setField('lat', Number(point.lat).toFixed(7))
      setField('lng', Number(point.lng).toFixed(7))
      setSelectedAddressLabel(String(point.formatted || '').trim())
      setGeocodeMessage('Đã ghim vị trí theo địa chỉ.')
    } catch {
      setGeocodeMessage('Lỗi kết nối khi tìm vị trí. Vui lòng thử lại.')
    } finally {
      setGeocodeLoading(false)
    }
  }

  function handleUseCurrentLocation() {
    setGeocodeMessage('')
    if (!navigator.geolocation) {
      setGeocodeMessage('Trình duyệt không hỗ trợ lấy vị trí hiện tại.')
      return
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const nextLat = Number(pos.coords.latitude).toFixed(7)
        const nextLng = Number(pos.coords.longitude).toFixed(7)
        setField('lat', nextLat)
        setField('lng', nextLng)
        setSelectedAddressLabel('')
        setGeocodeMessage('Đã lấy vị trí hiện tại. Có thể điều chỉnh trên bản đồ nếu cần.')
      },
      () => {
        setGeocodeMessage('Không thể lấy vị trí hiện tại. Vui lòng kiểm tra quyền truy cập vị trí.')
      },
      { enableHighAccuracy: true, timeout: 10000 },
    )
  }

  function toggleVulnerable(value) {
    setForm((prev) => {
      const current = Array.isArray(prev.vulnerableGroups) ? prev.vulnerableGroups : []
      const has = current.includes(value)
      return {
        ...prev,
        vulnerableGroups: has ? current.filter((x) => x !== value) : [...current, value],
      }
    })
    setDirty(true)
  }

  if (isEdit && detailQuery.isPending) {
    return <div className="arm-root arm-page-shell"><p>Đang tải dữ liệu chỉnh sửa…</p></div>
  }

  if (isEdit && detailQuery.isError) {
    return <div className="arm-root arm-page-shell"><p>Không tải được dữ liệu yêu cầu để chỉnh sửa.</p></div>
  }

  return (
    <div className="arm-root arm-page-shell">
      <AdminRequestModuleTopbar title={isEdit ? 'Chỉnh sửa yêu cầu cứu trợ' : 'Thêm yêu cầu cứu trợ'}>
        <button
          type="button"
          className="btn btn-light"
          onClick={() => navigate(isVolunteerVerifierEdit ? `/volunteer/verification/${requestId}` : '/admin/requests')}
        >
          {isVolunteerVerifierEdit ? 'Quay lại chi tiết xác minh' : 'Quay lại danh sách'}
        </button>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => submit('open')}
          disabled={mutation.isPending || Boolean(lockedMessage)}
        >
          {mutation.isPending ? 'Đang lưu...' : 'Lưu'}
        </button>
      </AdminRequestModuleTopbar>

      {lockedMessage ? <div className="arm-notice" style={{ marginBottom: 12 }}>{lockedMessage}</div> : null}
      {saveSuccessAt ? (
        <div className="arm-notice" style={{ marginBottom: 12, background: '#ecfdf3', borderColor: '#b7ebcd', color: '#166534' }}>
          Đã lưu thành công lúc {saveSuccessAt}.
        </div>
      ) : null}

      <section className="arm-grid-1">
        <div className="arm-review-block">
          <h3>Thông tin nguồn tiếp nhận & liên hệ</h3>
          <div className="arm-grid-3">
            <FieldSelect label="Kênh tiếp nhận" value={form.sourceChannel} onChange={(v) => setField('sourceChannel', v)} options={SOURCE_OPTIONS} />
            <FieldSelect label="Loại người gửi" value={form.senderType} onChange={(v) => setField('senderType', v)} options={SENDER_OPTIONS} />
            <FieldSelect label="Mức công khai" value={form.displayLevel} onChange={(v) => setField('displayLevel', v)} options={DISPLAY_OPTIONS} />
            <FieldInput label="Người liên hệ" value={form.contactName} onChange={(v) => setField('contactName', v)} error={errors.contactName} />
            <FieldInput label="Số điện thoại" value={form.contactPhone} onChange={(v) => setField('contactPhone', v.replace(/[^\d]/g, '').slice(0, 10))} error={errors.contactPhone} />
            <FieldInput label="Email" value={form.contactEmail} onChange={(v) => setField('contactEmail', v)} />
          </div>
          <FieldInput label="Địa chỉ liên hệ" value={form.contactAddress} onChange={(v) => setField('contactAddress', v)} />
          <FieldTextarea label="Ghi chú liên hệ" value={form.contactNote} onChange={(v) => setField('contactNote', v)} />
        </div>

      </section>
      {mutation.error ? <div className="arm-small-note" style={{ color: '#b91c1c' }}>{String(mutation.error.message || 'Lưu không thành công, dữ liệu chưa được cập nhật')}</div> : null}

      <section className="arm-review-block arm-situation-section" style={{ marginTop: 12 }}>
        <div className="arm-userlike-section-title">
          <h2>
            <i className="fa-solid fa-triangle-exclamation" /> Mô tả yêu cầu
          </h2>
        </div>
        <div className="arm-userlike-grid">
          <FieldInput label="Tiêu đề yêu cầu *" value={form.title} onChange={(v) => setField('title', v)} error={errors.title} />
          <FieldSelect label="Loại tình huống (tuỳ chọn)" value={form.incidentType} onChange={(v) => setField('incidentType', v)} options={INCIDENT_OPTIONS} error={errors.incidentType} />

          <div className="arm-field arm-field-full">
            <label className={errors.description ? 'rr-label-error' : ''}>Mô tả tình trạng</label>
            <textarea
              className={errors.description ? 'rr-input-error' : ''}
              value={form.description}
              onChange={(e) => setField('description', e.target.value)}
              placeholder="Hãy mô tả rõ: xảy ra khi nào, bao nhiêu hộ bị ảnh hưởng, đang thiếu gì..."
            />
            <div className="arm-small-note">{(form.description || '').trim().length} ký tự</div>
            {errors.description ? <small style={{ color: '#b91c1c' }}>{errors.description}</small> : null}
          </div>

          <FieldSelect label="Mức độ khẩn cấp" value={form.severity} onChange={(v) => setField('severity', v)} options={SEVERITY_OPTIONS} error={errors.severity} />
          <FieldInput label="Số người bị ảnh hưởng" value={form.affectedPeople} onChange={(v) => setField('affectedPeople', v.replace(/[^\d]/g, ''))} error={errors.affectedPeople} />

          <div className="arm-field arm-field-full">
            <label>Nhóm ưu tiên cần hỗ trợ</label>
            <div className="arm-chip-wrap">
              {VULNERABLE_OPTIONS.map((option) => {
                const active = (form.vulnerableGroups || []).includes(option.value)
                return (
                  <button
                    key={option.value}
                    type="button"
                    className={`arm-chip ${active ? 'active' : ''}`}
                    onClick={() => toggleVulnerable(option.value)}
                  >
                    {option.label}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="arm-field arm-address-field-full arm-field-full">
            <div className="arm-location-top-row">
              <div className="arm-location-address-col">
                <label className={errors.addressText ? 'rr-label-error' : ''}>Địa chỉ hiện trường</label>
                <div className="arm-address-suggest-wrap">
                  <input
                    className={errors.addressText ? 'rr-input-error' : ''}
                    value={form.addressText}
                    autoComplete="off"
                    role="combobox"
                    aria-expanded={addressSuggestions.length > 0 || suggestLoading}
                    aria-controls="arm-address-suggest-listbox"
                    aria-autocomplete="list"
                    onChange={(e) => {
                      setGeocodeMessage('')
                      setSelectedAddressLabel('')
                      setField('addressText', e.target.value)
                    }}
                    onFocus={() => {
                      if (blurCloseTimerRef.current) window.clearTimeout(blurCloseTimerRef.current)
                    }}
                    onBlur={() => {
                      blurCloseTimerRef.current = window.setTimeout(() => {
                        setAddressSuggestions([])
                        setSuggestionIndex(-1)
                      }, 200)
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'ArrowDown') {
                        if (!addressSuggestions.length) return
                        e.preventDefault()
                        setSuggestionIndex((i) => {
                          const next = i < 0 ? 0 : i + 1
                          return Math.min(addressSuggestions.length - 1, next)
                        })
                        return
                      }
                      if (e.key === 'ArrowUp') {
                        if (!addressSuggestions.length) return
                        e.preventDefault()
                        setSuggestionIndex((i) => Math.max(0, (i < 0 ? 0 : i) - 1))
                        return
                      }
                      if (e.key === 'Escape') {
                        setAddressSuggestions([])
                        setSuggestionIndex(-1)
                        return
                      }
                      if (e.key === 'Enter') {
                        e.preventDefault()
                        if (suggestionIndex >= 0 && addressSuggestions[suggestionIndex]) {
                          applySuggestion(addressSuggestions[suggestionIndex])
                        } else {
                          handleGeocodeFromAddress()
                        }
                      }
                    }}
                    placeholder="Số nhà, đường, phường/xã, tỉnh — hoặc tìm theo tên địa danh"
                  />
                  {(suggestLoading || addressSuggestions.length > 0) ? (
                    <ul id="arm-address-suggest-listbox" className="arm-address-suggest-list" role="listbox" aria-label="Gợi ý địa chỉ">
                      {suggestLoading && addressSuggestions.length === 0 ? (
                        <li className="arm-address-suggest-item" role="presentation">
                          <i className="fa-solid fa-spinner fa-spin" aria-hidden />
                          Đang tìm gợi ý...
                        </li>
                      ) : null}
                      {addressSuggestions.map((s, i) => (
                        <li
                          key={s.id}
                          role="option"
                          aria-selected={i === suggestionIndex}
                          className={`arm-address-suggest-item ${i === suggestionIndex ? 'is-active' : ''}`}
                          onMouseDown={(ev) => {
                            ev.preventDefault()
                            applySuggestion(s)
                          }}
                        >
                          <i className="fa-solid fa-location-dot" aria-hidden />
                          <span className="arm-address-suggest-text">
                            <span className="arm-address-suggest-title">{s.label}</span>
                            {s.sublabel ? <span className="arm-address-suggest-sublabel">{s.sublabel}</span> : null}
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              </div>
              <div className="arm-location-note-col">
                <label htmlFor="arm-location-note-input">Ghi chú đường đi</label>
                <input
                  id="arm-location-note-input"
                  className="arm-location-note-input"
                  value={form.locationNote}
                  onChange={(e) => setField('locationNote', e.target.value)}
                  placeholder="Đường nhỏ, ngập sâu, gần trường học..."
                  aria-label="Ghi chú đường đi"
                />
              </div>
            </div>
            <div className="arm-location-btn-row">
              <button type="button" className="btn btn-light arm-location-pin-btn" disabled={geocodeLoading} onClick={handleGeocodeFromAddress}>
                <i className="fa-solid fa-magnifying-glass-location" aria-hidden />
                {geocodeLoading ? 'Đang tìm...' : 'Ghim địa chỉ lên bản đồ'}
              </button>
              <button type="button" className="btn btn-light arm-location-pin-btn" onClick={handleUseCurrentLocation}>
                <i className="fa-solid fa-location-crosshairs" aria-hidden />
                Lấy vị trí hiện tại
              </button>
            </div>
            {geocodeMessage ? <div className={geocodeMessage.startsWith('Đã') ? 'arm-small-note arm-address-help' : 'rr-error-text'}>{geocodeMessage}</div> : null}
            {errors.addressText ? <small style={{ color: '#b91c1c' }}>{errors.addressText}</small> : null}
          </div>
        </div>
        <RequestLikeMapCard
          lat={hasMapPoint ? latNum : null}
          lng={hasMapPoint ? lngNum : null}
        />
        {hasMapPoint ? (
          <div className="arm-small-note arm-coords-line">
            <span>Tọa độ đã chọn</span>
            <strong>{latNum.toFixed(7)}, {lngNum.toFixed(7)}</strong>
          </div>
        ) : null}
        {errors.location ? <div className="rr-error-text">{errors.location}</div> : null}
      </section>

      <section className="arm-review-block" style={{ marginTop: 12 }}>
        <h3>Nhu cầu</h3>
        {form.needs.map((need, index) => (
          <div key={`need-${index}`} className="arm-need-item">
            <div className="arm-need-grid-2row">
              <div className="arm-field arm-need-kind">
                <label>Loại nhu cầu</label>
                <select value={need.kind} onChange={(e) => setNeed(index, 'kind', e.target.value)}>
                  {NEED_KIND_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>

              <div className="arm-need-name">
                <FieldInput
                  label="Tên nhu cầu"
                  value={need.name}
                  onChange={(v) => setNeed(index, 'name', v)}
                  error={errors[`needs.${index}.name`]}
                />
              </div>

              <div className="arm-need-value">
                <FieldInput
                  label={need.kind === 'CASH' ? 'Số tiền' : 'Số lượng'}
                  value={need.kind === 'CASH' ? need.amount : need.qty}
                  onChange={(v) => setNeed(index, need.kind === 'CASH' ? 'amount' : 'qty', sanitizeNeedNumericInput(v))}
                  error={errors[`needs.${index}.value`]}
                />
              </div>

              <div className="arm-need-unit">
                <FieldInput
                  label="Đơn vị"
                  value={need.unit}
                  onChange={(v) => setNeed(index, 'unit', v)}
                  error={errors[`needs.${index}.unit`]}
                />
              </div>

              <div className="arm-field arm-need-remove-col">
                <label
                  className="arm-need-remove-trigger"
                  role="button"
                  tabIndex={0}
                  aria-label="Xóa nhu cầu"
                  title="Xóa nhu cầu"
                  onClick={() => openRemoveNeedDialog(index)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      openRemoveNeedDialog(index)
                    }
                  }}
                >
                  <i className="fa-solid fa-trash" />
                </label>
              </div>

              <div className="arm-field arm-need-note-inline">
                <label>Ghi chú</label>
                <input
                  value={need.note}
                  onChange={(e) => setNeed(index, 'note', e.target.value)}
                  placeholder="Ghi chú bổ sung cho nhu cầu này"
                />
              </div>
            </div>
          </div>
        ))}
        <button type="button" className="btn btn-light arm-need-add-btn" onClick={addNeed}>Thêm nhu cầu</button>
        {errors.needs ? <div className="arm-small-note" style={{ color: '#b91c1c' }}>{errors.needs}</div> : null}
      </section>

      <details className="arm-review-block arm-audit-details arm-evidence-details" style={{ marginTop: 12 }} open>
        <summary className="arm-audit-summary">
          <span style={{ flex: 1, minWidth: 0, textAlign: 'left' }}>
            <span className="arm-audit-title">Minh chứng</span>
            <span className="arm-audit-sub">Đính kèm ảnh/tài liệu và quản lý danh sách tệp đã chọn.</span>
          </span>
          <span className="arm-audit-chevron" aria-hidden>▼</span>
        </summary>
        <div className="arm-audit-body">
          <div className="arm-evidence-grid">
            <div className="arm-field arm-field-full">
              <label>Ảnh hiện trường</label>
              <div className="arm-evidence-upload">
                <div className="arm-evidence-upload-head">
                  <i className="fa-solid fa-images" />
                  <span>Tải ảnh minh chứng</span>
                </div>
                <label className="arm-evidence-upload-btn">
                  <i className="fa-solid fa-cloud-arrow-up" /> Chọn ảnh
                  <input type="file" accept="image/*" multiple onChange={handlePickEvidenceImages} />
                </label>
                <div className="arm-small-note">
                  {(form.evidence.imageNames || []).length
                    ? `Đã chọn ${(form.evidence.imageNames || []).length} ảnh`
                    : 'Chưa chọn ảnh nào'}
                </div>
              </div>
            </div>

            <div className="arm-field arm-field-full">
              <label>Video / tài liệu bổ sung</label>
              <div className="arm-evidence-upload">
                <div className="arm-evidence-upload-head">
                  <i className="fa-solid fa-file-circle-plus" />
                  <span>Tải video/tài liệu</span>
                </div>
                <div className="arm-evidence-upload-actions">
                  <label className="arm-evidence-upload-btn">
                    <i className="fa-solid fa-folder-open" /> Chọn tệp
                    <input type="file" multiple onChange={handlePickEvidenceDocs} />
                  </label>
                  <div className="arm-evidence-upload-row">
                    <input
                      placeholder="Nhập URL video/tài liệu"
                      value={docUrlDraft}
                      onChange={(e) => setDocUrlDraft(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault()
                          addEvidenceDocUrl()
                        }
                      }}
                    />
                    <button type="button" className="btn btn-light" onClick={addEvidenceDocUrl}>Thêm URL</button>
                  </div>
                </div>
                <div className="arm-small-note">
                  {(form.evidence.docNames || []).length
                    ? `Đã chọn ${(form.evidence.docNames || []).length} tệp`
                    : 'Chưa chọn tệp nào'}
                </div>
              </div>
            </div>

            <div className="arm-field arm-field-full">
              <label>Ghi chú minh chứng</label>
              <textarea
                value={form.evidence.note}
                onChange={(e) => setForm((prev) => ({ ...prev, evidence: { ...prev.evidence, note: e.target.value } }))}
                placeholder="Ví dụ: ảnh chụp lúc 8h sáng, khu vực ngập sâu 0.8m..."
              />
            </div>
          </div>

          <div className="arm-evidence-picked">
            <h4>Tệp đã chọn</h4>
            {!(form.evidence.imageNames || []).length && !(form.evidence.docNames || []).length ? (
              <div className="arm-notice">Chưa có tệp nào. Bạn vẫn có thể tiếp tục nhưng nên có ít nhất 1 ảnh minh chứng.</div>
            ) : null}

            {(form.evidence.imageNames || []).map((name, idx) => (
              <div key={`img-${idx}`} className="arm-evidence-line">
                <div className="arm-evidence-name">
                  <span className="arm-badge">Ảnh</span>
                  <strong>{name}</strong>
                </div>
                <button type="button" className="btn btn-light" onClick={() => removeEvidence('image', idx)}>Xóa</button>
              </div>
            ))}

            {(form.evidence.docNames || []).map((name, idx) => (
              <div key={`doc-${idx}`} className="arm-evidence-line">
                <div className="arm-evidence-name">
                  <span className="arm-badge arm-st-submitted">Tài liệu</span>
                  <strong>{name}</strong>
                </div>
                <button type="button" className="btn btn-light" onClick={() => removeEvidence('doc', idx)}>Xóa</button>
              </div>
            ))}
          </div>
        </div>
      </details>

      {removeNeedDialog.open ? (
        <div className="arm-confirm-backdrop" role="presentation" onClick={closeRemoveNeedDialog}>
          <div
            className="arm-confirm-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="arm-remove-need-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="arm-confirm-icon">
              <i className="fa-solid fa-trash" aria-hidden />
            </div>
            <h3 id="arm-remove-need-title">Xác nhận xóa nhu cầu</h3>
            <p>Nhu cầu này sẽ bị xóa khỏi biểu mẫu hiện tại. Bạn có muốn tiếp tục không?</p>
            <div className="arm-confirm-actions">
              <button type="button" className="btn arm-confirm-cancel-btn" onClick={closeRemoveNeedDialog}>
                Hủy
              </button>
              <button type="button" className="btn arm-confirm-delete-btn" onClick={confirmRemoveNeed}>
                Xóa nhu cầu
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}

function buildPayload(form, actionMode) {
  const initialStatus = actionMode === 'draft'
    ? RELIEF_REQUEST_STATUS.DRAFT
    : actionMode === 'queue' ? RELIEF_REQUEST_STATUS.SUBMITTED : form.initialStatus
  return {
    sourceChannel: form.sourceChannel,
    senderType: form.senderType,
    displayLevel: form.displayLevel,
    contactName: form.contactName,
    contactPhone: form.contactPhone,
    contactEmail: form.contactEmail,
    contactAddress: form.contactAddress,
    contactNote: form.contactNote,
    title: form.title,
    description: form.description,
    severity: form.severity,
    incidentType: form.incidentType,
    addressText: form.addressText,
    lat: Number(form.lat),
    lng: Number(form.lng),
    affectedPeople: form.affectedPeople ? Number(form.affectedPeople) : 0,
    households: form.households ? Number(form.households) : 0,
    urgent: Boolean(form.urgent),
    vulnerableGroups: Array.isArray(form.vulnerableGroups) ? form.vulnerableGroups : [],
    locationNote: form.locationNote,
    deadline: form.deadline,
    initialStatus,
    evidence: form.evidence,
    needs: form.needs.map(toPayloadNeed),
    editReasonType: form.editReasonType,
    editReasonNote: form.editReasonNote,
    editedBy: form.editedBy || 'admin',
  }
}

function validate(form, isEdit) {
  const next = {}
  if (!String(form.contactName || '').trim()) next.contactName = 'Vui lòng nhập người liên hệ'
  if (!String(form.contactPhone || '').trim()) next.contactPhone = 'Vui lòng nhập số điện thoại'
  if (String(form.contactPhone || '').trim() && !/^(03|05|07|08|09)\d{8}$/.test(String(form.contactPhone || '').trim())) {
    next.contactPhone = 'Số điện thoại không đúng định dạng'
  }
  if (!String(form.title || '').trim()) next.title = 'Vui lòng nhập tiêu đề yêu cầu'
  if (!String(form.incidentType || '').trim()) next.incidentType = 'Vui lòng chọn loại tình huống'
  if (!String(form.severity || '').trim()) next.severity = 'Vui lòng chọn mức độ khẩn'
  if (!String(form.description || '').trim() || String(form.description || '').trim().length < 10) next.description = 'Mô tả chưa đủ rõ để tiếp nhận'
  if (!String(form.addressText || '').trim()) next.addressText = 'Vui lòng nhập địa chỉ hoặc vị trí'
  const lat = Number(form.lat)
  const lng = Number(form.lng)
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    next.location = 'Vui lòng ghim địa chỉ lên bản đồ hoặc chọn vị trí trực tiếp trên bản đồ'
  } else if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
    next.location = 'Tọa độ không hợp lệ'
  }
  if (String(form.affectedPeople || '').trim() && Number(form.affectedPeople) < 0) next.affectedPeople = 'Số người bị ảnh hưởng không hợp lệ'
  if (String(form.households || '').trim() && Number(form.households) < 0) next.households = 'Số hộ bị ảnh hưởng không hợp lệ'
  if (!Array.isArray(form.needs) || form.needs.length === 0) next.needs = 'Cần ít nhất 1 nhu cầu sơ bộ'
  form.needs.forEach((need, idx) => {
    if (!String(need.name || '').trim()) next[`needs.${idx}.name`] = 'Vui lòng nhập tên nhu cầu'
    const kind = String(need.kind || '').toUpperCase()
    if (kind === 'CASH') {
      if (!String(need.amount || '').trim()) next[`needs.${idx}.value`] = 'Vui lòng nhập số tiền'
      else if (exceedsNeedAmountLimit(need.amount)) {
        next[`needs.${idx}.value`] = 'Số tiền vượt quá giới hạn (tối đa 9.999.999.999.999.999,99 VNĐ)'
      } else if ((parseNeedNumericValue(need.amount) ?? 0) <= 0) next[`needs.${idx}.value`] = 'Giá trị phải lớn hơn 0'
    } else {
      if (!String(need.qty || '').trim()) next[`needs.${idx}.value`] = 'Vui lòng nhập số lượng'
      else if (exceedsNeedQtyLimit(need.qty)) {
        next[`needs.${idx}.value`] = 'Số lượng vượt quá giới hạn (tối đa 999.999.999.999.999,999)'
      } else if ((parseNeedNumericValue(need.qty) ?? 0) <= 0) next[`needs.${idx}.value`] = 'Giá trị phải lớn hơn 0'
      if (!String(need.unit || '').trim()) next[`needs.${idx}.unit`] = 'Vui lòng nhập đơn vị'
    }
  })
  if (isEdit && !String(form.editReasonType || '').trim()) next.editReasonType = 'Vui lòng nhập lý do chỉnh sửa'
  if (isEdit && !String(form.editReasonNote || '').trim()) next.editReasonNote = 'Vui lòng nhập lý do chỉnh sửa'
  return next
}

function toPayloadFromDetail(detail) {
  if (!detail) return {}
  const payload = {
    sourceChannel: detail.sourceChannel || 'MANUAL',
    senderType: String(detail.senderType || 'INDIVIDUAL').toUpperCase(),
    displayLevel: String(detail.displayLevel || 'PUBLIC').toUpperCase(),
    contactName: detail.requesterName || '',
    contactPhone: detail.contactPhone || '',
    contactEmail: detail.contactEmail || '',
    contactAddress: detail.contactAddress || '',
    contactNote: detail.contactNote || '',
    title: detail.title || '',
    description: detail.description || '',
    severity: detail.severity || 'MEDIUM',
    incidentType: detail.incidentType || '',
    addressText: detail.addressText || '',
    lat: detail.lat != null ? Number(detail.lat) : null,
    lng: detail.lng != null ? Number(detail.lng) : null,
    affectedPeople: detail.affectedPeople != null ? Number(detail.affectedPeople) : 0,
    households: detail.households != null ? Number(detail.households) : 0,
    urgent: Boolean(detail.isSos),
    vulnerableGroups: Array.isArray(detail.vulnerableGroups) ? detail.vulnerableGroups : [],
    locationNote: detail.locationNote || '',
    deadline: detail.deadline || '',
    initialStatus: detail.status || 'SUBMITTED',
    evidence: {
      imageNames: (detail.evidence || [])
        .filter((f) => String(f.mimeType || '').startsWith('image'))
        .map((f) => f.fileName || f.fileUrl),
      docNames: (detail.evidence || [])
        .filter((f) => !String(f.mimeType || '').startsWith('image'))
        .map((f) => f.fileName || f.fileUrl),
      note: '',
    },
    needs: (detail.needs || []).map((need) => ({
      kind: String(need.kind || '').toUpperCase(),
      name: String(need.name || '').trim(),
      unit: String(need.unit || '').trim(),
      qty: need.qty == null || need.qty === '' ? null : Number(need.qty),
      amount: need.amount == null || need.amount === '' ? null : Number(need.amount),
      note: String(need.note || '').trim(),
    })),
    editReasonType: 'STANDARDIZE',
    editReasonNote: 'Cập nhật bởi admin',
    editedBy: 'admin',
  }
  return payload
}

function normalizeForCompare(value) {
  if (Array.isArray(value)) return value.map((item) => normalizeForCompare(item))
  if (value && typeof value === 'object') {
    return Object.keys(value)
      .sort()
      .reduce((acc, key) => {
        acc[key] = normalizeForCompare(value[key])
        return acc
      }, {})
  }
  return value == null ? null : value
}

function isSameValue(a, b) {
  return JSON.stringify(normalizeForCompare(a)) === JSON.stringify(normalizeForCompare(b))
}

function buildDeltaPayload(nextPayload, baselinePayload) {
  const delta = {}
  Object.keys(nextPayload || {}).forEach((key) => {
    if (!isSameValue(nextPayload[key], baselinePayload?.[key])) {
      delta[key] = nextPayload[key]
    }
  })
  return delta
}

function diffPayload(actualPayload, expectedPayload) {
  const allKeys = new Set([...Object.keys(actualPayload || {}), ...Object.keys(expectedPayload || {})])
  return [...allKeys].filter((key) => !isSameValue(actualPayload?.[key], expectedPayload?.[key]))
}

function FieldInput({ label, value, onChange, error, placeholder = '' }) {
  return (
    <div className="arm-field">
      <label>{label}</label>
      <input value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
      {error ? <small style={{ color: '#b91c1c' }}>{error}</small> : null}
    </div>
  )
}

function FieldTextarea({ label, value, onChange, error }) {
  return (
    <div className="arm-field">
      <label>{label}</label>
      <textarea value={value} onChange={(e) => onChange(e.target.value)} />
      {error ? <small style={{ color: '#b91c1c' }}>{error}</small> : null}
    </div>
  )
}

function FieldSelect({ label, value, onChange, options, error }) {
  return (
    <div className="arm-field">
      <label>{label}</label>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((opt) => {
          if (typeof opt === 'string') return <option key={opt} value={opt}>{opt}</option>
          return <option key={opt.value} value={opt.value}>{opt.label}</option>
        })}
      </select>
      {error ? <small style={{ color: '#b91c1c' }}>{error}</small> : null}
    </div>
  )
}

function RequestLikeMapCard({ lat, lng }) {
  const valid = Number.isFinite(lat) && Number.isFinite(lng)
  if (!valid) {
    return (
      <div className="arm-field" style={{ marginTop: 8 }}>
        <label>Bản đồ vị trí yêu cầu</label>
        <div className="arm-notice">Nhập đầy đủ tọa độ để hiển thị bản đồ tương tự trang chi tiết yêu cầu của user.</div>
      </div>
    )
  }
  const inVn = lat >= VN_BOUNDS.minLat && lat <= VN_BOUNDS.maxLat && lng >= VN_BOUNDS.minLng && lng <= VN_BOUNDS.maxLng
  const delta = 0.01
  const localBbox = `${Math.max(VN_BOUNDS.minLng, lng - delta)}%2C${Math.max(VN_BOUNDS.minLat, lat - delta)}%2C${Math.min(VN_BOUNDS.maxLng, lng + delta)}%2C${Math.min(VN_BOUNDS.maxLat, lat + delta)}`
  const vnBbox = `${VN_BOUNDS.minLng}%2C${VN_BOUNDS.minLat}%2C${VN_BOUNDS.maxLng}%2C${VN_BOUNDS.maxLat}`
  const marker = `${lat}%2C${lng}`
  const src = inVn
    ? `https://www.openstreetmap.org/export/embed.html?bbox=${localBbox}&layer=mapnik&marker=${marker}`
    : `https://www.openstreetmap.org/export/embed.html?bbox=${vnBbox}&layer=mapnik`

  return (
    <div className="arm-field arm-form-map" style={{ marginTop: 8 }}>
      <label>Bản đồ vị trí yêu cầu</label>
      <div className="rd-map-frame-wrap">
        <iframe title="Bản đồ vị trí yêu cầu" loading="lazy" referrerPolicy="no-referrer-when-downgrade" src={src} />
      </div>
    </div>
  )
}
