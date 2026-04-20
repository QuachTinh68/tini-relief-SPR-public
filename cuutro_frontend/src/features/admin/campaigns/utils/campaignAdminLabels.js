/** @param {string} status */
export function campaignStatusBadgeClass(status) {
  const s = String(status || '').toUpperCase()
  if (s === 'DRAFT') return 'draft'
  if (s === 'READY') return 'ready'
  if (s === 'FUNDRAISING_OPEN') return 'open'
  if (s === 'FUNDRAISING_CLOSED') return 'closed-funding'
  if (s === 'OPERATING') return 'operating'
  if (s === 'CLOSED') return 'ended'
  if (s === 'ARCHIVED') return 'archived'
  return 'draft'
}

/** @param {string} status */
export function campaignStatusLabelVi(status) {
  const s = String(status || '').toUpperCase()
  const map = {
    DRAFT: 'Nháp',
    READY: 'Chờ mở',
    FUNDRAISING_OPEN: 'Đang mở gây quỹ',
    FUNDRAISING_CLOSED: 'Đóng gây quỹ',
    OPERATING: 'Đang vận hành',
    CLOSED: 'Đã kết thúc',
    ARCHIVED: 'Lưu trữ',
  }
  return map[s] || status || '—'
}
