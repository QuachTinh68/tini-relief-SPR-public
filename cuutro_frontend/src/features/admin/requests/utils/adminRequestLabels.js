import { normalizeReliefRequestStatus } from '../../../common/constants/reliefRequestStatus'

/** Nhãn hiển thị (DB lưu mã / tiếng Anh ngắn) — khớp mock HTML. */

const DISPLAY_LEVEL = {
  public: 'Công khai yêu cầu',
  private: 'Riêng tư',
  limited: 'Giới hạn thông tin nhạy cảm',
}

const INCIDENT = {
  thien_tai: 'Thiên tai',
  lu_lut: 'Lũ lụt / ngập',
  sat_lo: 'Sạt lở',
  hoa_hoan: 'Hỏa hoạn',
  y_te: 'Y tế khẩn cấp',
  thieu_nuoc_sach: 'Thiếu nước sạch',
  'thieu nuoc sach': 'Thiếu nước sạch',
  mua_ret_keo_dai: 'Mưa rét kéo dài',
  dich_benh: 'Dịch bệnh',
  tai_nan: 'Tai nạn',
  khac: 'Khác',
}

export function labelDisplayLevel(code) {
  if (!code) return '—'
  const k = String(code).toLowerCase()
  return DISPLAY_LEVEL[k] || code
}

export function labelIncidentType(code) {
  if (!code) return '—'
  const k = String(code).toLowerCase().replace(/\s+/g, ' ')
  return INCIDENT[k] || code
}

export function labelSenderType(raw) {
  const v = String(raw || '').toLowerCase()
  if (v === 'organization' || v === 'org' || v === 'to_chuc') return 'Tổ chức'
  return 'Cá nhân'
}

export function dupRiskLabel(risk) {
  const u = String(risk || 'LOW').toUpperCase()
  if (u === 'HIGH') return 'Cao'
  if (u === 'MEDIUM') return 'Trung bình'
  return 'Thấp'
}

const STATUS_ARM = {
  DRAFT: 'arm-st-draft',
  SUBMITTED: 'arm-st-submitted',
  NEED_MORE_INFO: 'arm-st-need_more_info',
  TRIAGE_PENDING: 'arm-st-triage_pending',
  FIELD_VERIFYING: 'arm-st-field_verifying',
  VERIFIED: 'arm-st-verified',
  REJECTED: 'arm-st-rejected',
  CONVERTED_TO_CAMPAIGN: 'arm-st-converted_to_campaign',
  CLOSED: 'arm-st-closed',
}

const SEV_ARM = {
  CRITICAL: 'arm-ur-critical',
  HIGH: 'arm-ur-high',
  MEDIUM: 'arm-ur-medium',
  LOW: 'arm-ur-low',
}

export function armStatusBadgeClass(status) {
  const n = normalizeReliefRequestStatus(status)
  return STATUS_ARM[n] || 'arm-st-draft'
}

export function armUrgencyBadgeClass(severity) {
  const u = String(severity || 'MEDIUM').toUpperCase()
  return SEV_ARM[u] || 'arm-ur-medium'
}

export function armDupBadgeClass(risk) {
  const u = String(risk || 'LOW').toUpperCase()
  return `arm-dup-${u}`
}
