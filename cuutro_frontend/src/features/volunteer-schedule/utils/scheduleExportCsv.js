import { fdt } from './scheduleDateUtils'

const TYPE_LABELS = {
  VERIFY: 'Xác minh yêu cầu',
  CAMPAIGN: 'Chiến dịch (tham gia)',
  CAMPAIGN_MANAGE: 'Chiến dịch (điều phối)',
  RECEIPT: 'Tiếp nhận hàng',
  DUTY: 'Ca trực',
  REPORT: 'Báo cáo',
  REMINDER: 'Nhắc hẹn cá nhân',
  DELIVERY: 'Bàn giao/vận chuyển',
}

const STATUS_LABELS = {
  ASSIGNED: 'Được giao',
  IN_PROGRESS: 'Đang xử lý',
  SUBMITTED: 'Chờ Admin',
  DONE: 'Hoàn tất',
  OVERDUE: 'Quá hạn',
}

function csvCell(v) {
  return `"${String(v ?? '').replace(/"/g, '""')}"`
}

export function exportScheduleCsv(events) {
  const headers = ['Ma lich', 'Loai', 'Tieu de', 'Bat dau', 'Ket thuc', 'Trang thai', 'Uu tien', 'Chien dich', 'Dia diem', 'Nguon DB']
  const lines = [headers.join(',')]
  events.forEach((e) => {
    lines.push(
      [
        csvCell(e.id),
        csvCell(TYPE_LABELS[String(e.uiType || '').toUpperCase()] || e.uiType),
        csvCell(e.title),
        csvCell(fdt(e.startAt)),
        csvCell(fdt(e.endAt)),
        csvCell(STATUS_LABELS[e.status] || e.status),
        csvCell(e.priority),
        csvCell(e.campaignName),
        csvCell(e.location),
        csvCell(e.sourceHint),
      ].join(','),
    )
  })
  const blob = new Blob([`\ufeff${lines.join('\n')}`], { type: 'text/csv;charset=utf-8' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = `volunteer-schedule-${new Date().toISOString().slice(0, 10)}.csv`
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(a.href)
}
