export const TYPE_LABELS = {
  VERIFY: 'Xác minh yêu cầu',
  CAMPAIGN: 'Chiến dịch (tham gia)',
  CAMPAIGN_MANAGE: 'Chiến dịch (điều phối)',
  RECEIPT: 'Tiếp nhận hàng',
  DUTY: 'Ca trực',
  REPORT: 'Báo cáo',
  REMINDER: 'Nhắc hẹn cá nhân',
  DELIVERY: 'Bàn giao/vận chuyển',
}

export function isCampaignScheduleUi(uiType) {
  const u = String(uiType ?? '').toUpperCase()
  return u === 'CAMPAIGN' || u === 'CAMPAIGN_MANAGE'
}

export const STATUS_LABELS = {
  ASSIGNED: 'Được giao',
  IN_PROGRESS: 'Đang xử lý',
  SUBMITTED: 'Chờ Admin',
  DONE: 'Hoàn tất',
  OVERDUE: 'Quá hạn',
}

export function statusBadgeClass(status) {
  const st = String(status || '').toUpperCase()
  if (st === 'DONE') return 'bg'
  if (st === 'OVERDUE') return 'br'
  if (st === 'SUBMITTED') return 'bp'
  return 'bb'
}

export function priorityBadgeClass(priority) {
  const p = String(priority || '').toUpperCase()
  if (p === 'CRITICAL') return 'br'
  if (p === 'HIGH') return 'ba'
  return 'bb'
}
