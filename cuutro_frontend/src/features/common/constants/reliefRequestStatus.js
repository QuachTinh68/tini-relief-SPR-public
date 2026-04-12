export const RELIEF_REQUEST_STATUS = Object.freeze({
  DRAFT: 'DRAFT',
  SUBMITTED: 'SUBMITTED',
  NEED_MORE_INFO: 'NEED_MORE_INFO',
  TRIAGE_PENDING: 'TRIAGE_PENDING',
  FIELD_VERIFYING: 'FIELD_VERIFYING',
  VERIFIED: 'VERIFIED',
  REJECTED: 'REJECTED',
  CONVERTED_TO_CAMPAIGN: 'CONVERTED_TO_CAMPAIGN',
  CLOSED: 'CLOSED',
})

const LEGACY_STATUS_ALIAS = Object.freeze({
  CAN_BO_SUNG: RELIEF_REQUEST_STATUS.NEED_MORE_INFO,
  RECEIVED: RELIEF_REQUEST_STATUS.TRIAGE_PENDING,
  VERIFYING: RELIEF_REQUEST_STATUS.FIELD_VERIFYING,
  ACCEPTED: RELIEF_REQUEST_STATUS.VERIFIED,
  DONE: RELIEF_REQUEST_STATUS.VERIFIED,
  CONVERTED: RELIEF_REQUEST_STATUS.CONVERTED_TO_CAMPAIGN,
})

export const RELIEF_REQUEST_STATUS_META = Object.freeze({
  [RELIEF_REQUEST_STATUS.DRAFT]: { label: 'Nháp', badgeClass: 'draft' },
  [RELIEF_REQUEST_STATUS.SUBMITTED]: { label: 'Đã gửi', badgeClass: 'submitted' },
  [RELIEF_REQUEST_STATUS.NEED_MORE_INFO]: { label: 'Cần bổ sung', badgeClass: 'need_more_info' },
  [RELIEF_REQUEST_STATUS.TRIAGE_PENDING]: { label: 'Chờ phân loại', badgeClass: 'triage_pending' },
  [RELIEF_REQUEST_STATUS.FIELD_VERIFYING]: { label: 'Đang xác minh', badgeClass: 'field_verifying' },
  [RELIEF_REQUEST_STATUS.VERIFIED]: { label: 'Đã xác minh', badgeClass: 'verified' },
  [RELIEF_REQUEST_STATUS.REJECTED]: { label: 'Từ chối', badgeClass: 'rejected' },
  [RELIEF_REQUEST_STATUS.CONVERTED_TO_CAMPAIGN]: { label: 'Đã chuyển chiến dịch', badgeClass: 'converted_to_campaign' },
  [RELIEF_REQUEST_STATUS.CLOSED]: { label: 'Đã đóng', badgeClass: 'closed' },
})

export const RELIEF_REQUEST_STATUS_OPTIONS = Object.freeze([
  { value: RELIEF_REQUEST_STATUS.DRAFT, label: RELIEF_REQUEST_STATUS_META[RELIEF_REQUEST_STATUS.DRAFT].label },
  { value: RELIEF_REQUEST_STATUS.SUBMITTED, label: RELIEF_REQUEST_STATUS_META[RELIEF_REQUEST_STATUS.SUBMITTED].label },
  { value: RELIEF_REQUEST_STATUS.NEED_MORE_INFO, label: RELIEF_REQUEST_STATUS_META[RELIEF_REQUEST_STATUS.NEED_MORE_INFO].label },
  { value: RELIEF_REQUEST_STATUS.TRIAGE_PENDING, label: RELIEF_REQUEST_STATUS_META[RELIEF_REQUEST_STATUS.TRIAGE_PENDING].label },
  { value: RELIEF_REQUEST_STATUS.FIELD_VERIFYING, label: RELIEF_REQUEST_STATUS_META[RELIEF_REQUEST_STATUS.FIELD_VERIFYING].label },
  { value: RELIEF_REQUEST_STATUS.VERIFIED, label: RELIEF_REQUEST_STATUS_META[RELIEF_REQUEST_STATUS.VERIFIED].label },
  { value: RELIEF_REQUEST_STATUS.CONVERTED_TO_CAMPAIGN, label: RELIEF_REQUEST_STATUS_META[RELIEF_REQUEST_STATUS.CONVERTED_TO_CAMPAIGN].label },
  { value: RELIEF_REQUEST_STATUS.CLOSED, label: RELIEF_REQUEST_STATUS_META[RELIEF_REQUEST_STATUS.CLOSED].label },
  { value: RELIEF_REQUEST_STATUS.REJECTED, label: RELIEF_REQUEST_STATUS_META[RELIEF_REQUEST_STATUS.REJECTED].label },
])

export function normalizeReliefRequestStatus(value) {
  const upper = String(value || '').toUpperCase()
  return LEGACY_STATUS_ALIAS[upper] || upper
}

export function getReliefRequestStatusMeta(value) {
  const normalized = normalizeReliefRequestStatus(value)
  return RELIEF_REQUEST_STATUS_META[normalized] || { label: value || 'Không xác định', badgeClass: '' }
}

export function getReliefRequestStatusLabel(value) {
  return getReliefRequestStatusMeta(value).label
}

