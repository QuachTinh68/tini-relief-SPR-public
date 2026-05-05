export const REPORT_STATUS_META = {
  SUBMITTED: { label: 'Chờ duyệt', badge: 'bp', tab: 'PENDING' },
  NEED_MORE_INFO: { label: 'Cần bổ sung', badge: 'ba', tab: 'PENDING' },
  APPROVED: { label: 'Đã duyệt', badge: 'bb', tab: 'APPROVED' },
  PUBLISHED: { label: 'Đã public', badge: 'bg', tab: 'PUBLIC' },
  UNPUBLISHED: { label: 'Đã gỡ public', badge: 'bgr', tab: 'APPROVED' },
  REJECTED: { label: 'Từ chối', badge: 'br', tab: 'REJECTED' },
  DRAFT: { label: 'Bản nháp', badge: 'bgr', tab: 'PENDING' },
  ARCHIVED: { label: 'Lưu trữ', badge: 'bgr', tab: 'REJECTED' },
}

export const REPORT_TYPE_LABEL = {
  FINAL_REPORT: 'Tổng kết cuối chiến dịch',
  VOLUNTEER_REPORT: 'Báo cáo Volunteer',
  FINANCIAL_REPORT: 'Báo cáo tài chính',
  DISTRIBUTION_REPORT: 'Báo cáo phân phối',
}

export function formatBytesMb(bytes) {
  if (!bytes) return '—'
  return `${(Number(bytes) / 1024 / 1024).toFixed(1)} MB`
}

export function fmtDateTimeVi(value) {
  if (!value) return '—'
  try {
    return new Date(value).toLocaleString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    })
  } catch {
    return '—'
  }
}

