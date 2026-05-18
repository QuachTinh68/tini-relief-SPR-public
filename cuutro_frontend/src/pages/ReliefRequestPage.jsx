import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'

import logo from '../assets/images/logos/logo.png'
import FloatingNavbar from '../components/shared/FloatingNavbar'
import Footer from '../components/landing/Footer'
import {
  createReliefRequest,
  updateReliefRequest,
  uploadReliefRequestEvidence,
} from '../features/relief-request/api/reliefRequestApi'
import ReliefShell from '../features/relief-request/components/ReliefShell'
import Step1Contact from '../features/relief-request/components/steps/Step1Contact'
import Step2Situation from '../features/relief-request/components/steps/Step2Situation'
import Step3Needs from '../features/relief-request/components/steps/Step3Needs'
import Step4Evidence from '../features/relief-request/components/steps/Step4Evidence'
import Step5Review from '../features/relief-request/components/steps/Step5Review'
import { DEFAULT_DRAFT } from '../features/relief-request/constants/reliefRequestDefaults'
import { clearReliefDraft, readReliefDraft, writeReliefDraft } from '../features/relief-request/utils/reliefDraftStorage'
import { hasValidIncidentCoordinates } from '../features/relief-request/utils/mapCoordinates'
import { fetchRequestHistoryDetail } from '../features/request-history/api/requestHistoryApi'
import { getAuthSession } from '../features/auth/api/authStorage'
import { fetchMyProfile } from '../features/user-profile/api/userProfileApi'
import '../features/relief-request/styles/reliefRequest.css'

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080').replace(/\/+$/, '')
const MAX_EVIDENCE_FILE_SIZE = 30 * 1024 * 1024
const MAX_NEED_AMOUNT_DIGITS = 16 // DB: numeric(18,2) => up to 16 integer digits when scale=2
const MAX_NEED_QTY_DIGITS = 15 // DB: numeric(18,3) => up to 15 integer digits when scale=3

function ensureStep(raw) {
  const parsed = Number(raw || 1)
  if (Number.isNaN(parsed) || parsed < 1) return 1
  if (parsed > 5) return 5
  return parsed
}

function formatCommaNumber(value) {
  const digits = String(value || '').replace(/[^\d]/g, '')
  if (!digits) return ''
  return Number(digits).toLocaleString('en-US')
}

function normalizePhoneInput(value) {
  const digits = String(value || '').replace(/[^\d]/g, '')
  if (digits.startsWith('84')) return `0${digits.slice(2, 11)}`
  return digits.slice(0, 10)
}

function splitUploadableFiles(files = []) {
  const accepted = []
  const rejected = []
  files.forEach((file) => {
    if (Number(file?.size || 0) > MAX_EVIDENCE_FILE_SIZE) rejected.push(file)
    else accepted.push(file)
  })
  return { accepted, rejected }
}

function normalizeMediaUrl(url = '') {
  const raw = String(url || '').trim()
  if (!raw) return ''
  if (/^https?:\/\//i.test(raw)) return raw
  if (raw.startsWith('/media/')) return raw
  if (raw.startsWith('media/')) return `/${raw}`
  if (raw.startsWith('/')) return raw
  return `/media/${raw}`
}

function resolveMediaPreviewUrl(url = '') {
  const normalized = normalizeMediaUrl(url)
  if (!normalized) return ''
  if (/^https?:\/\//i.test(normalized)) return normalized
  if (!normalized.startsWith('/')) return `${API_BASE_URL}/${normalized}`
  return `${API_BASE_URL}${normalized}`
}

function displayFileLabel(value) {
  const raw = String(value || '').trim()
  if (!raw) return ''
  const normalized = raw.split('?')[0].split('#')[0]
  const parts = normalized.split('/')
  return parts[parts.length - 1] || raw
}

function isValidVietnamPhone(value) {
  const normalized = normalizePhoneInput(value)
  return /^(03|05|07|08|09)\d{8}$/.test(normalized)
}

export default function ReliefRequestPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()
  const [draft, setDraft] = useState(() => readReliefDraft())
  const [otpState, setOtpState] = useState({ showHotline: false, showBox: false, code: '', message: 'Chưa xác minh', error: false })
  const [step1Errors, setStep1Errors] = useState({
    contactName: false,
    contactPhone: false,
    contactPhoneFormat: false,
    contactAddress: false,
    otpVerified: false,
    beneficiaryName: false,
    beneficiaryPhone: false,
    beneficiaryPhoneFormat: false,
  })
  const [step2Errors, setStep2Errors] = useState({
    title: false,
    incidentType: false,
    description: false,
    addressText: false,
    location: false,
  })
  const [needForm, setNeedForm] = useState({ kind: 'CASH', name: '', vatPhamId: '', qty: '', unit: 'VNĐ', note: '' })
  const [needFormErrors, setNeedFormErrors] = useState({ qty: '' })
  const [isQtyFocused, setIsQtyFocused] = useState(false)
  const [editingNeedIndex, setEditingNeedIndex] = useState(-1)
  const [imagePreviews, setImagePreviews] = useState([])
  const [previewIndex, setPreviewIndex] = useState(-1)
  const [submitState, setSubmitState] = useState({ loading: false, success: false, code: '', error: '' })
  const [uploadingEvidence, setUploadingEvidence] = useState({ image: false, doc: false })
  const [toast, setToast] = useState({ show: false, type: 'success', message: '' })
  const [urgentModalOpen, setUrgentModalOpen] = useState(false)
  const [editMode, setEditMode] = useState('create')
  const step = ensureStep(searchParams.get('step'))
  const requestId = searchParams.get('requestId')

  const createMutation = useMutation({ mutationFn: createReliefRequest })
  const updateMutation = useMutation({ mutationFn: ({ id, payload }) => updateReliefRequest(id, payload) })

  const validation = useMemo(() => ({
    otp: Boolean(draft.otpVerified),
    needs: draft.needs.length > 0,
    location: Boolean(draft.addressText?.trim() && hasValidIncidentCoordinates(draft.lat, draft.lng)),
  }), [draft])

  const moneyHints = useMemo(() => {
    const rawDigits = String(needForm.qty || '').replace(/[^\d]/g, '')
    const base = Number(rawDigits || 0)
    if (needForm.kind !== 'CASH' || base <= 0) return []
    return [base * 10000, base * 100000, base * 1000000]
  }, [needForm.kind, needForm.qty])

  const qtyDisplayValue = useMemo(
    () => (isQtyFocused ? String(needForm.qty || '') : formatCommaNumber(needForm.qty)),
    [isQtyFocused, needForm.qty],
  )

  const moneyPreview = useMemo(() => {
    const formatted = formatCommaNumber(needForm.qty)
    if (!formatted) return needForm.kind === 'CASH' ? 'Giá trị nhập: —' : 'Số lượng nhập: —'
    return needForm.kind === 'CASH'
      ? `Giá trị nhập: ${formatted} VNĐ`
      : `Số lượng nhập: ${formatted}`
  }, [needForm.kind, needForm.qty])

  const saveDraft = (next) => {
    setDraft((prev) => {
      const value = typeof next === 'function' ? next(prev) : next
      writeReliefDraft(value)
      return value
    })
  }

  useEffect(() => {
    // Prefill contact info from current session (create mode only).
    if (requestId) return
    const session = getAuthSession()
    const user = session?.user || {}
    const fullName = String(user.fullName || user.name || '').trim()
    const phone = String(user.phone || '').trim()
    const address = String(user.address || user.addressText || user.address_text || '').trim()
    const verifiedStatus = String(user.verifiedStatus || '').toUpperCase()
    const shouldMarkVerified = verifiedStatus === 'VERIFIED'

    if (!fullName && !phone && !address) return

    saveDraft((prev) => {
      const next = { ...prev }
      if (!String(prev.contactName || '').trim() && fullName) next.contactName = fullName
      if (!String(prev.contactPhone || '').trim() && phone) next.contactPhone = phone
      if (!String(prev.contactAddress || '').trim() && address) next.contactAddress = address
      if (shouldMarkVerified && phone && !prev.otpVerified) next.otpVerified = true
      return next
    })
  }, [requestId])

  useEffect(() => {
    // Fallback: load address from DB if session doesn't have it.
    if (requestId) return
    if (String(draft.contactAddress || '').trim()) return
    let cancelled = false

    async function loadAddress() {
      try {
        const p = await fetchMyProfile()
        const addr = String(p?.address || '').trim()
        if (!addr || cancelled) return
        saveDraft((prev) => {
          if (String(prev.contactAddress || '').trim()) return prev
          return { ...prev, contactAddress: addr }
        })
      } catch {
        // ignore
      }
    }

    loadAddress()
    return () => { cancelled = true }
  }, [requestId, draft.contactAddress])

  useEffect(() => {
    let cancelled = false
    async function loadForEdit() {
      if (!requestId) return
      try {
        const detail = await fetchRequestHistoryDetail(requestId)
        if (!detail || cancelled) return
        const permission = detail.editPermission || {}
        if (permission.canFullEdit) {
          setEditMode('full')
        } else if (permission.canSupplementOnly) {
          setEditMode('supplement')
          setToast({
            show: true,
            type: 'error',
            message: 'Yêu cầu đang được xác minh, bạn chỉ có thể bổ sung thông tin',
          })
        } else {
          setToast({
            show: true,
            type: 'error',
            message: 'Yêu cầu đã được xác nhận, vui lòng tạo yêu cầu mới nếu nội dung thay đổi lớn',
          })
          navigate(`/relief-request/history/${requestId}`)
          return
        }
        const mapped = {
          ...DEFAULT_DRAFT,
          senderType: detail.senderType || DEFAULT_DRAFT.senderType,
          requestSubmitterType: detail.requestSubmitterType || DEFAULT_DRAFT.requestSubmitterType,
          contactEmail: detail.contactEmail || '',
          contactAddress: detail.contactAddress || '',
          contactRole: detail.contactRole || '',
          contactNote: detail.contactNote || '',
          title: detail.title || '',
          description: detail.description || '',
          severity: detail.severity || DEFAULT_DRAFT.severity,
          affectedPeople: detail.affectedPeople ?? DEFAULT_DRAFT.affectedPeople,
          incidentType: detail.incidentType || '',
          locationNote: detail.locationNote || '',
          contactName: detail.contactName || '',
          contactPhone: detail.contactPhone || '',
          addressText: detail.addressText || '',
          lat: detail.lat || DEFAULT_DRAFT.lat,
          lng: detail.lng || DEFAULT_DRAFT.lng,
          otpVerified: Boolean(detail.otpVerified),
          urgent: Boolean(detail.urgent),
          vulnerableGroups: Array.isArray(detail.vulnerableGroups) ? detail.vulnerableGroups : [],
          evidence: {
            imageNames: detail.evidence?.imageNames || [],
            docNames: detail.evidence?.docNames || [],
            note: detail.evidence?.note || '',
          },
          needs: Array.isArray(detail.needs)
            ? detail.needs.map((n) => ({
              kind: n.kind,
              name: n.name,
              vatPhamId: n.vatPhamId || '',
              qty: String(n.kind === 'CASH' ? (n.amount || '') : (n.qty || '')).replace(/[^\d]/g, ''),
              unit: n.kind === 'CASH' ? 'VNĐ' : (n.unit || ''),
              note: n.note || '',
            }))
            : [],
        }
        if (Array.isArray(detail.beneficiaries) && detail.beneficiaries.length) {
          const primary = detail.beneficiaries.find((b) => b?.isPrimary) || detail.beneficiaries[0]
          mapped.beneficiary = {
            ...DEFAULT_DRAFT.beneficiary,
            kind: primary?.kind || DEFAULT_DRAFT.beneficiary.kind,
            name: primary?.name || '',
            phone: primary?.phone || '',
            addressText: primary?.addressText || '',
            note: primary?.note || '',
            isPrimary: true,
          }
        }
        saveDraft(mapped)
        setImagePreviews((mapped.evidence?.imageNames || []).map(resolveMediaPreviewUrl))
        setToast({ show: true, type: 'success', message: 'Đang chỉnh sửa yêu cầu hiện có.' })
      } catch {
        if (!cancelled) setToast({ show: true, type: 'error', message: 'Không thể tải dữ liệu để chỉnh sửa.' })
      }
    }
    loadForEdit()
    return () => { cancelled = true }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requestId])

  useEffect(() => {
    if (!toast.show) return undefined
    const timer = window.setTimeout(() => setToast((prev) => ({ ...prev, show: false })), 2600)
    return () => window.clearTimeout(timer)
  }, [toast.show])

  const setField = (key, value) => {
    if (key === 'otpCode') {
      setOtpState((prev) => ({ ...prev, code: value.replace(/[^\d]/g, '') }))
      return
    }
    if (key === 'contactRole') {
      saveDraft({ ...draft, contactRole: value })
      return
    }
    if (key.startsWith('beneficiary.')) {
      const subKey = key.slice('beneficiary.'.length)
      if (subKey === 'phone') {
        const normalizedPhone = normalizePhoneInput(value)
        setStep1Errors((prev) => ({
          ...prev,
          beneficiaryName: false,
          beneficiaryPhone: false,
          beneficiaryPhoneFormat: false,
        }))
        saveDraft({
          ...draft,
          beneficiary: {
            ...(draft.beneficiary || {}),
            phone: normalizedPhone,
          },
        })
        return
      }
      if (subKey === 'affectedPeople') {
        // Field removed from UI; ignore updates if any legacy code calls it.
        return
      }
      setStep1Errors((prev) => ({
        ...prev,
        beneficiaryName: false,
        beneficiaryPhone: false,
        beneficiaryPhoneFormat: false,
      }))
      saveDraft({
        ...draft,
        beneficiary: {
          ...(draft.beneficiary || {}),
          [subKey]: value,
        },
      })
      return
    }
    if (key === 'contactPhone') {
      const normalizedPhone = normalizePhoneInput(value)
      setStep1Errors((prev) => ({ ...prev, contactPhone: false, contactPhoneFormat: false }))
      saveDraft({ ...draft, contactPhone: normalizedPhone, otpVerified: false })
      return
    }
    if (step === 1 && Object.prototype.hasOwnProperty.call(step1Errors, key)) {
      setStep1Errors((prev) => ({ ...prev, [key]: false }))
    }
    if (step === 2) {
      if (key === 'title') setStep2Errors((prev) => ({ ...prev, title: false }))
      if (key === 'incidentType') setStep2Errors((prev) => ({ ...prev, incidentType: false }))
      if (key === 'description') setStep2Errors((prev) => ({ ...prev, description: false }))
      if (key === 'addressText') setStep2Errors((prev) => ({ ...prev, addressText: false }))
    }
    saveDraft({ ...draft, [key]: value })
  }

  const goStep = (nextStep) => {
    const next = { step: String(nextStep) }
    if (requestId) next.requestId = requestId
    setSearchParams(next)
  }

  const onUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert('Trình duyệt không hỗ trợ định vị GPS.')
      return
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        saveDraft({
          ...draft,
          lat: Number(position.coords.latitude).toFixed(7),
          lng: Number(position.coords.longitude).toFixed(7),
          addressText: draft.addressText || 'Vị trí GPS hiện tại',
          locationNote: draft.locationNote || 'Lấy tự động từ thiết bị',
        })
      },
      () => alert('Không thể lấy vị trí hiện tại. Vui lòng kiểm tra quyền truy cập vị trí.'),
      { enableHighAccuracy: true, timeout: 10000 },
    )
  }

  const onChangeNeedForm = (key, value) => {
    if (key === 'kind') {
      setNeedForm((prev) => ({
        ...prev,
        kind: value,
        vatPhamId: value === 'CASH' ? '' : prev.vatPhamId,
        unit: value === 'CASH' ? 'VNĐ' : (prev.unit === 'VNĐ' ? '' : prev.unit),
      }))
      return
    }
    if (key === 'name') {
      setNeedForm((prev) => ({ ...prev, name: value, vatPhamId: '' }))
      return
    }
    if (key === 'qty') {
      setNeedFormErrors((prev) => ({ ...prev, qty: '' }))
      const digits = String(value || '').replace(/[^\d]/g, '')
      const maxDigits = needForm.kind === 'CASH' ? MAX_NEED_AMOUNT_DIGITS : MAX_NEED_QTY_DIGITS
      setNeedForm((prev) => ({ ...prev, qty: digits.slice(0, maxDigits) }))
      return
    }
    setNeedForm((prev) => ({ ...prev, [key]: value }))
  }

  const onAddNeed = () => {
    const qtyDigits = String(needForm.qty || '').replace(/[^\d]/g, '')
    const maxDigits = needForm.kind === 'CASH' ? MAX_NEED_AMOUNT_DIGITS : MAX_NEED_QTY_DIGITS
    const qtyValue = Number(qtyDigits || 0)
    if (qtyDigits.length > maxDigits) {
      setNeedFormErrors((prev) => ({
        ...prev,
        qty: needForm.kind === 'CASH'
          ? 'Giá trị quá lớn (tối đa 16 chữ số).'
          : 'Số lượng quá lớn (tối đa 15 chữ số).',
      }))
      return
    }
    if (!qtyDigits || qtyValue <= 0) {
      setNeedFormErrors((prev) => ({ ...prev, qty: 'Vui lòng nhập số hợp lệ lớn hơn 0.' }))
      return
    }
    setNeedFormErrors((prev) => ({ ...prev, qty: '' }))
    if (!needForm.name.trim() || !needForm.unit.trim()) {
      alert('Vui lòng nhập tên hạng mục, số lượng/giá trị và đơn vị hợp lệ.')
      return
    }
    const nextItem = { ...needForm, qty: String(Number(qtyDigits || 0)) }
    if (editingNeedIndex >= 0) {
      const cloned = [...draft.needs]
      cloned[editingNeedIndex] = nextItem
      saveDraft({ ...draft, needs: cloned })
      setEditingNeedIndex(-1)
    } else {
      saveDraft({ ...draft, needs: [...draft.needs, nextItem] })
    }
    setNeedForm({ kind: 'CASH', name: '', vatPhamId: '', qty: '', unit: 'VNĐ', note: '' })
    setNeedFormErrors({ qty: '' })
    setIsQtyFocused(false)
  }

  const onPickNeedCatalogItem = (item) => {
    if (!item?.vatPhamId) return
    const kindDefault = String(item.kindDefault || '').toUpperCase()
    setNeedForm((prev) => ({
      ...prev,
      vatPhamId: item.vatPhamId,
      name: item.name || prev.name,
      kind: kindDefault || prev.kind,
      unit: kindDefault === 'CASH' ? 'VNĐ' : (item.unitDefault || prev.unit),
    }))
  }

  const onEditNeed = (idx) => {
    const item = draft.needs[idx]
    if (!item) return
    setNeedFormErrors({ qty: '' })
    setNeedForm({ ...item, qty: String(item.qty || '').replace(/[^\d]/g, '') })
    setIsQtyFocused(false)
    setEditingNeedIndex(idx)
  }

  const onRemoveNeed = (idx) => {
    const next = [...draft.needs]
    next.splice(idx, 1)
    saveDraft({ ...draft, needs: next })
    if (editingNeedIndex === idx) {
      setEditingNeedIndex(-1)
      setNeedForm({ kind: 'CASH', name: '', vatPhamId: '', qty: '', unit: 'VNĐ', note: '' })
    }
  }

  const onPickImages = (event) => {
    const files = Array.from(event.target.files || [])
    if (!files.length) return
    const { accepted, rejected } = splitUploadableFiles(files)
    if (rejected.length) {
      setToast({
        show: true,
        type: 'error',
        message: `Có ${rejected.length} ảnh vượt quá 30MB nên không thể upload.`,
      })
    }
    if (!accepted.length) {
      event.target.value = ''
      return
    }
    setUploadingEvidence((prev) => ({ ...prev, image: true }))
    event.target.value = ''
    uploadReliefRequestEvidence('image', accepted)
      .then((response) => {
        const urls = Array.isArray(response?.files)
          ? response.files.map((item) => normalizeMediaUrl(item?.fileUrl)).filter(Boolean)
          : []
        if (!urls.length) throw new Error('Không nhận được URL tệp sau khi upload ảnh.')
        setImagePreviews((prev) => [...prev, ...urls.map(resolveMediaPreviewUrl)])
        saveDraft((prev) => ({
          ...prev,
          evidence: {
            ...prev.evidence,
            imageNames: [...prev.evidence.imageNames, ...urls],
          },
        }))
      })
      .catch((error) => {
        setToast({ show: true, type: 'error', message: error.message || 'Không thể upload ảnh minh chứng.' })
      })
      .finally(() => setUploadingEvidence((prev) => ({ ...prev, image: false })))
  }

  const onPickDocs = (event) => {
    const files = Array.from(event.target.files || [])
    if (!files.length) return
    const { accepted, rejected } = splitUploadableFiles(files)
    if (rejected.length) {
      setToast({
        show: true,
        type: 'error',
        message: `Có ${rejected.length} tệp vượt quá 30MB nên không thể upload.`,
      })
    }
    if (!accepted.length) {
      event.target.value = ''
      return
    }
    setUploadingEvidence((prev) => ({ ...prev, doc: true }))
    event.target.value = ''
    uploadReliefRequestEvidence('doc', accepted)
      .then((response) => {
        const urls = Array.isArray(response?.files)
          ? response.files.map((item) => normalizeMediaUrl(item?.fileUrl)).filter(Boolean)
          : []
        if (!urls.length) throw new Error('Không nhận được URL tệp sau khi upload tài liệu.')
        saveDraft((prev) => ({
          ...prev,
          evidence: {
            ...prev.evidence,
            docNames: [...prev.evidence.docNames, ...urls],
          },
        }))
      })
      .catch((error) => {
        setToast({ show: true, type: 'error', message: error.message || 'Không thể upload tài liệu.' })
      })
      .finally(() => setUploadingEvidence((prev) => ({ ...prev, doc: false })))
  }

  const onAddDocUrl = (url) => {
    const value = String(url || '').trim()
    if (!value) return
    saveDraft({ ...draft, evidence: { ...draft.evidence, docNames: [...draft.evidence.docNames, normalizeMediaUrl(value)] } })
  }

  const onRemoveImage = (idx) => {
    const nextNames = [...draft.evidence.imageNames]
    nextNames.splice(idx, 1)
    const nextPreviews = [...imagePreviews]
    const removed = nextPreviews.splice(idx, 1)[0]
    if (removed && removed.startsWith('blob:')) URL.revokeObjectURL(removed)
    setImagePreviews(nextPreviews)
    saveDraft({ ...draft, evidence: { ...draft.evidence, imageNames: nextNames } })
  }

  const onRemoveDoc = (idx) => {
    const nextNames = [...draft.evidence.docNames]
    nextNames.splice(idx, 1)
    saveDraft({ ...draft, evidence: { ...draft.evidence, docNames: nextNames } })
  }

  const onSubmit = async () => {
    if (!validation.otp || !validation.needs || !validation.location) {
      setSubmitState({ loading: false, success: false, code: '', error: 'Yêu cầu chưa đủ điều kiện gửi. Vui lòng kiểm tra checklist.' })
      return
    }
    setSubmitState({ loading: true, success: false, code: '', error: '' })
    try {
      const payload = {
        senderType: draft.senderType,
        contactEmail: draft.contactEmail,
        contactAddress: draft.contactAddress,
        contactRole: (draft.contactRole || '').trim() || null,
        contactNote: draft.contactNote,
        title: draft.title,
        description: draft.description ?? '',
        severity: draft.severity,
        affectedPeople: draft.affectedPeople ? Number(draft.affectedPeople) : null,
        incidentType: draft.incidentType ?? '',
        locationNote: draft.locationNote,
        contactName: draft.contactName,
        contactPhone: draft.contactPhone,
        addressText: draft.addressText,
        lat: Number(draft.lat),
        lng: Number(draft.lng),
        otpVerified: draft.otpVerified,
        urgent: draft.urgent,
        vulnerableGroups: draft.vulnerableGroups,
        evidence: draft.evidence,
        requestSubmitterType: draft.requestSubmitterType || 'SELF',
        beneficiaries: (draft.senderType === 'individual' && String(draft.requestSubmitterType || 'SELF').toUpperCase() !== 'SELF')
          ? [{
              kind: (draft.beneficiary?.kind || 'INDIVIDUAL'),
              name: (draft.beneficiary?.name || '').trim(),
              phone: (draft.beneficiary?.phone || '').trim() || null,
              addressText: (draft.beneficiary?.addressText || '').trim() || null,
              note: (draft.beneficiary?.note || '').trim() || null,
              isPrimary: true,
            }]
          : null,
        needs: draft.needs.map((item) => ({
          kind: item.kind,
          name: item.name,
          vatPhamId: item.vatPhamId || null,
          unit: item.unit,
          qty: item.kind === 'CASH' ? null : Number(item.qty),
          amount: item.kind === 'CASH' ? Number(item.qty) : null,
          note: item.note,
        })),
      }
      const response = requestId
        ? await updateMutation.mutateAsync({ id: requestId, payload })
        : await createMutation.mutateAsync(payload)
      setSubmitState({ loading: false, success: true, code: response.code || response.id, error: '' })
      const updateSuccessMessage = editMode === 'supplement'
        ? 'Đã cập nhật yêu cầu thành công. Admin sẽ xem lại phiên bản mới nhất'
        : 'Đã cập nhật yêu cầu thành công. Admin sẽ xem lại phiên bản mới nhất'
      setToast({
        show: true,
        type: 'success',
        message: requestId ? updateSuccessMessage : 'Gửi yêu cầu thành công.',
      })
      clearReliefDraft()
    } catch (error) {
      setSubmitState({ loading: false, success: false, code: '', error: error.message || 'Không thể gửi yêu cầu.' })
      setToast({ show: true, type: 'error', message: error.message || 'Không thể gửi yêu cầu.' })
    }
  }

  let main = null
  let aside = null
  if (step === 1) {
    main = (
      <Step1Contact
        draft={draft}
        onChange={setField}
        errors={step1Errors}
        canSendOtp={isValidVietnamPhone(draft.contactPhone)}
        otpState={otpState}
        onSendOtp={() => {
          if (!isValidVietnamPhone(draft.contactPhone)) {
            setStep1Errors((prev) => ({ ...prev, contactPhone: true, contactPhoneFormat: true }))
            setOtpState((prev) => ({ ...prev, showBox: false, message: 'Vui lòng nhập số điện thoại hợp lệ.', error: true }))
            return
          }
          setOtpState((prev) => ({ ...prev, showBox: true, message: 'OTP demo đã gửi: dùng mã 123456', error: false }))
        }}
        onVerifyOtp={() => {
          if (otpState.code === '123456') {
            saveDraft({ ...draft, otpVerified: true })
            setOtpState((prev) => ({ ...prev, showBox: false, message: 'Đã xác minh OTP', error: false }))
          } else {
            setOtpState((prev) => ({ ...prev, message: 'Mã OTP không đúng, thử 123456', error: true }))
          }
        }}
        onNext={() => {
          const invalidPhoneFormat = Boolean(draft.contactPhone?.trim()) && !isValidVietnamPhone(draft.contactPhone)
          const isRep = draft.senderType === 'individual' && String(draft.requestSubmitterType || 'SELF').toUpperCase() !== 'SELF'
          const beneficiaryNameMissing = isRep && !(draft.beneficiary?.name || '').trim()
          const beneficiaryPhoneRaw = String(draft.beneficiary?.phone || '').trim()
          const beneficiaryPhoneMissing = isRep && !beneficiaryPhoneRaw
          const beneficiaryPhoneInvalidFormat = isRep && beneficiaryPhoneRaw && !isValidVietnamPhone(beneficiaryPhoneRaw)
          const nextErrors = {
            contactName: !draft.contactName?.trim(),
            contactPhone: !draft.contactPhone?.trim() || invalidPhoneFormat,
            contactPhoneFormat: invalidPhoneFormat,
            contactAddress: false,
            otpVerified: !draft.otpVerified,
            beneficiaryName: beneficiaryNameMissing,
            beneficiaryPhone: beneficiaryPhoneMissing || beneficiaryPhoneInvalidFormat,
            beneficiaryPhoneFormat: beneficiaryPhoneInvalidFormat,
          }
          setStep1Errors(nextErrors)
          if (
            nextErrors.contactName
            || nextErrors.contactPhone
            || nextErrors.beneficiaryName
            || nextErrors.beneficiaryPhone
          ) {
            alert('Vui lòng nhập đầy đủ các trường bắt buộc.')
            return
          }
          if (nextErrors.otpVerified) {
            alert('Cần xác minh OTP số điện thoại trước khi tiếp tục.')
            return
          }
          goStep(2)
        }}
      />
    )
    aside = (
      <>
        <div className="rr-section-title"><h2>Lưu ý</h2></div>
        <div className="rr-help">Điền đúng thông tin để giảm thời gian xác minh và tránh bị yêu cầu bổ sung.</div>
        <div className="rr-review-block">
          <div className="rr-help"><strong>Ai sẽ dùng thông tin này?</strong></div>
          <div className="rr-help">Admin và người xác minh hiện trường sẽ gọi điện, đối chiếu vị trí và chuẩn hóa dữ liệu.</div>
        </div>
        <div className="rr-review-block">
          <div className="rr-help"><strong>Nên chuẩn bị</strong></div>
          <div className="rr-help">Điện thoại luôn liên lạc được, địa chỉ cụ thể, và thông tin người đại diện nếu gửi thay cộng đồng hoặc tổ chức.</div>
        </div>
      </>
    )
  } else if (step === 2) {
    main = (
      <Step2Situation
        draft={draft}
        errors={step2Errors}
        onChange={setField}
        onToggleVulnerable={(value) => {
          const set = new Set(draft.vulnerableGroups)
          if (set.has(value)) set.delete(value)
          else set.add(value)
          saveDraft({ ...draft, vulnerableGroups: Array.from(set) })
        }}
        onUseCurrentLocation={onUseCurrentLocation}
        onPickLocation={(nextLat, nextLng, patch = {}) => {
          setStep2Errors((prev) => ({ ...prev, location: false }))
          const nextAddr = String(patch.addressText || '').trim()
          saveDraft({
            ...draft,
            lat: nextLat,
            lng: nextLng,
            addressText: nextAddr || draft.addressText || 'Vị trí đã chọn trên bản đồ',
          })
        }}
        onBack={() => goStep(1)}
        onNext={() => {
          const nextErrors = {
            title: !draft.title?.trim(),
            incidentType: false,
            description: false,
            addressText: !draft.addressText?.trim(),
            location: !hasValidIncidentCoordinates(draft.lat, draft.lng),
          }
          setStep2Errors(nextErrors)
          if (nextErrors.title || nextErrors.addressText || nextErrors.location) {
            alert('Vui lòng điền đủ các trường bắt buộc và chọn vị trí.')
            return
          }
          goStep(3)
        }}
      />
    )
  } else if (step === 3) {
    main = (
      <Step3Needs
        form={needForm}
        qtyDisplayValue={qtyDisplayValue}
        qtyError={needFormErrors.qty}
        onFormChange={onChangeNeedForm}
        onQtyFocus={() => setIsQtyFocused(true)}
        onQtyBlur={() => {
          setIsQtyFocused(false)
          const qtyDigits = String(needForm.qty || '').replace(/[^\d]/g, '')
          if (qtyDigits && Number(qtyDigits) <= 0) {
            setNeedFormErrors((prev) => ({ ...prev, qty: 'Vui lòng nhập số hợp lệ lớn hơn 0.' }))
          }
        }}
        moneyHints={moneyHints}
        moneyPreview={moneyPreview}
        onPickMoneyHint={(value) => setNeedForm((prev) => ({ ...prev, qty: String(value) }))}
        onPickCatalogItem={onPickNeedCatalogItem}
        needs={draft.needs}
        onAddOrUpdate={onAddNeed}
        onEdit={onEditNeed}
        onRemove={onRemoveNeed}
        editingIndex={editingNeedIndex}
        onBack={() => goStep(2)}
        onNext={() => {
          if (!draft.needs.length) {
            alert('Vui lòng thêm ít nhất 1 hạng mục nhu cầu.')
            return
          }
          goStep(4)
        }}
      />
    )
  } else if (step === 4) {
    main = (
      <Step4Evidence
        evidence={draft.evidence}
        previews={imagePreviews}
        onPickImages={onPickImages}
        onPickDocs={onPickDocs}
        onAddDocUrl={onAddDocUrl}
        onRemoveImage={onRemoveImage}
        onRemoveDoc={onRemoveDoc}
        onOpenPreview={(idx) => setPreviewIndex(idx)}
        onChangeNote={(value) => saveDraft({ ...draft, evidence: { ...draft.evidence, note: value } })}
        uploadingEvidence={uploadingEvidence}
        onBack={() => goStep(3)}
        onNext={() => goStep(5)}
      />
    )
    aside = (
      <>
        <div className="rr-section-title"><h2>Minh chứng mạnh</h2></div>
        <div className="rr-help">Càng rõ ràng, yêu cầu càng dễ được tiếp nhận và phân loại nhanh.</div>
        <div className="rr-review-block">
          <div className="rr-help"><strong>Nên có</strong></div>
          <div className="rr-help">Ảnh tổng quan hiện trường, ảnh cận cảnh thiệt hại, clip ngắn và giấy xác nhận nếu có.</div>
        </div>
        <div className="rr-review-block">
          <div className="rr-help"><strong>Nếu chưa có tài liệu</strong></div>
          <div className="rr-help">Bạn vẫn có thể gửi yêu cầu, nhưng nên ghi chú rõ nguồn thông tin và người địa phương có thể xác minh.</div>
        </div>
        <div className="rr-review-block">
          <div className="rr-review-line"><span>Ảnh</span><strong>{draft.evidence.imageNames.length}</strong></div>
          <div className="rr-review-line"><span>Tài liệu khác</span><strong>{draft.evidence.docNames.length}</strong></div>
          {(uploadingEvidence.image || uploadingEvidence.doc) ? (
            <div className="rr-help">
              <i className="fa-solid fa-spinner fa-spin" /> Đang upload minh chứng...
            </div>
          ) : null}
        </div>
      </>
    )
  } else {
    main = (
      <Step5Review
        draft={draft}
        submitState={submitState}
        onBack={() => goStep(4)}
        onEditStep={goStep}
        onSubmit={onSubmit}
        onViewHistory={() => navigate('/relief-request/history')}
        onReset={() => {
          setDraft({ ...DEFAULT_DRAFT })
          writeReliefDraft({ ...DEFAULT_DRAFT })
          setSubmitState({ loading: false, success: false, code: '', error: '' })
          navigate('/relief-request/create?step=1')
        }}
      />
    )
    aside = (
      <>
        <div className="rr-section-title"><h2>Checklist gửi</h2></div>
        <div className="rr-help">Những điều hệ thống sẽ kiểm tra trước khi tạo mã yêu cầu.</div>
        <div className="rr-checklist">
          <h4 className={validation.otp ? 'ok' : 'fail'}>{validation.otp ? '✓ OTP đã xác minh' : '✕ OTP chưa xác minh'}</h4>
          <h4 className={validation.needs ? 'ok' : 'fail'}>{validation.needs ? '✓ Đã có hạng mục' : '✕ Chưa có hạng mục'}</h4>
          <h4 className={validation.location ? 'ok' : 'fail'}>{validation.location ? '✓ Đã có vị trí' : '✕ Thiếu vị trí'}</h4>
        </div>
        <div className="rr-review-block">
          <div className="rr-help">Mã dự kiến</div>
          <div className="rr-success-code">{submitState.code || 'Sẽ cấp sau khi gửi'}</div>
        </div>
      </>
    )
  }

  const titleMap = {
    1: 'Tạo yêu cầu cứu trợ',
    2: 'Tình huống và vị trí cứu trợ',
    3: 'Khai báo nhu cầu đa nhiệm',
    4: 'Minh chứng và tệp đính kèm',
    5: 'Xem lại và gửi yêu cầu',
  }
  const subtitleMap = {
    1: '',
    2: 'Mô tả đủ rõ để hệ thống ưu tiên xử lý và hỗ trợ phân loại.',
    3: 'Yêu cầu có thể gồm nhiều hạng mục: tiền, hiện vật, dịch vụ, tài sản mượn hoặc nhân lực.',
    4: 'Thêm ảnh hiện trường, video, giấy xác nhận hoặc tài liệu liên quan để tăng độ tin cậy.',
    5: 'Kiểm tra toàn bộ thông tin trước khi gửi.',
  }

  const heroAction = step === 1 ? (
    <div className="rr-hero-actions">
      <button
        className="rr-btn rr-btn-danger"
        type="button"
        onClick={() => {
          saveDraft({ ...draft, urgent: true })
          setUrgentModalOpen(true)
        }}
      >
        <i className="fa-solid fa-triangle-exclamation" /> Tôi đang khẩn cấp
      </button>
    </div>
  ) : null

  return (
    <div className="rr-page">
      <FloatingNavbar brandLabel="TiNi Relief" brandLogoSrc={logo} />
      <main className="rr-main">
        {toast.show ? (
          <div className={`rr-toast ${toast.type === 'error' ? 'error' : 'success'}`}>
            <i className={`fa-solid ${toast.type === 'error' ? 'fa-circle-exclamation' : 'fa-circle-check'}`} />
            <span>{toast.message}</span>
          </div>
        ) : null}
        <ReliefShell
          title={titleMap[step]}
          subtitle={subtitleMap[step]}
          currentStep={step}
          heroAction={heroAction}
          main={main}
          aside={aside}
        />
        {previewIndex >= 0 && (imagePreviews[previewIndex] || draft.evidence.imageNames[previewIndex]) ? (
          <div className="rr-img-modal" onClick={() => setPreviewIndex(-1)}>
            <div className="rr-img-modal-inner" onClick={(event) => event.stopPropagation()}>
              <button className="rr-img-modal-close" type="button" onClick={() => setPreviewIndex(-1)}>
                <i className="fa-solid fa-xmark" />
              </button>
              <img
                src={imagePreviews[previewIndex] || resolveMediaPreviewUrl(draft.evidence.imageNames[previewIndex])}
                alt={displayFileLabel(draft.evidence.imageNames[previewIndex])}
              />
              <div className="rr-help">{displayFileLabel(draft.evidence.imageNames[previewIndex])}</div>
            </div>
          </div>
        ) : null}
        {urgentModalOpen ? (
          <div className="rr-urgent-modal-backdrop" onClick={() => setUrgentModalOpen(false)}>
            <div className="rr-urgent-modal" onClick={(event) => event.stopPropagation()}>
              <div className="rr-urgent-icon">
                <i className="fa-solid fa-triangle-exclamation" />
              </div>
              <h3>Thông báo khẩn cấp</h3>
              <p>Bạn đang ở trạng thái khẩn cấp. Vui lòng liên hệ ngay hotline để được hỗ trợ nhanh nhất.</p>
              <a className="rr-urgent-hotline" href="tel:0981747104">
                <i className="fa-solid fa-phone-volume" />
                <span>Liên hệ khẩn:</span>
                <strong className="rr-hotline-number">0981747104</strong>
              </a>
              <div className="rr-urgent-actions">
                <button className="rr-btn rr-btn-ghost" type="button" onClick={() => setUrgentModalOpen(false)}>
                  Đóng
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </main>
      <Footer />
    </div>
  )
}

