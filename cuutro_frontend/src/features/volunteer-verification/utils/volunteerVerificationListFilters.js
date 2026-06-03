/** Lọc danh sách yêu cầu xác minh (volunteer): đồng bộ logic với badge bảng (FIELD_VERIFYING + đã gửi báo cáo). */
export const VOLUNTEER_VERIFICATION_STATUS_FILTER_OPTIONS = Object.freeze([
  { value: 'ALL', label: 'Tất cả trạng thái' },
  { value: 'FIELD_VERIFYING_OPEN', label: 'Đang xác minh' },
  { value: 'FIELD_VERIFYING_SENT', label: 'Đã gửi báo cáo' },
  { value: 'NEED_MORE_INFO', label: 'Cần bổ sung' },
  { value: 'VERIFIED', label: 'Đủ điều kiện' },
  { value: 'REJECTED', label: 'Không đạt' },
])

export function matchesVolunteerVerificationStatusFilter(row, filter) {
  if (!filter || filter === 'ALL') return true
  const s = String(row.status || '').toUpperCase()
  const submitted = Boolean(String(row.volunteerReportSubmittedAt || '').trim())
  if (filter === 'FIELD_VERIFYING_OPEN') return s === 'FIELD_VERIFYING' && !submitted
  if (filter === 'FIELD_VERIFYING_SENT') {
    return s === 'FIELD_VERIFIED_SUBMITTED' || (s === 'FIELD_VERIFYING' && submitted)
  }
  return s === filter
}
