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
  if (s === 'VOL_CLOSEOUT_REPORTED') return 'ended'
  if (s === 'VOL_CLOSEOUT_PENDING') return 'draft'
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
    VOL_CLOSEOUT_REPORTED: 'Đã báo cáo',
    VOL_CLOSEOUT_PENDING: 'Chưa báo cáo',
  }
  return map[s] || status || '—'
}
