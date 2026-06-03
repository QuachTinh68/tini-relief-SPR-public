export const ROLE_OPTIONS = [
  { value: 'ALL', label: 'Tất cả vai trò' },
  { value: 'USER', label: 'Người dùng' },
  { value: 'VOLUNTEER', label: 'Tình nguyện viên' },
  { value: 'ADMIN', label: 'Quản trị viên' },
]

export const STATUS_OPTIONS = [
  { value: 'ALL', label: 'Tất cả trạng thái' },
  { value: 'ACTIVE', label: 'Hoạt động' },
  { value: 'SUSPENDED', label: 'Bị khóa' },
  { value: 'DELETED', label: 'Đã xóa' },
]

export const VERIFY_OPTIONS = [
  { value: 'ALL', label: 'Tất cả xác minh' },
  { value: 'VERIFIED', label: 'Đã duyệt' },
  { value: 'PENDING', label: 'Chờ duyệt' },
  { value: 'NEED_MORE_INFO', label: 'Cần bổ sung' },
  { value: 'REJECTED', label: 'Từ chối' },
  { value: 'NONE', label: 'Không áp dụng' },
]

export const AVAILABLE_OPTIONS = [
  { value: 'AVAILABLE', label: 'Sẵn sàng' },
  { value: 'BUSY', label: 'Bận' },
  { value: 'OFFLINE', label: 'Ngoại tuyến' },
  { value: 'ON_MISSION', label: 'Đang làm nhiệm vụ' },
  { value: 'SUSPENDED', label: 'Tạm ngưng' },
]

export const VERIFY_EDIT_OPTIONS = [
  { value: 'PENDING', label: 'Chờ duyệt' },
  { value: 'VERIFIED', label: 'Đã duyệt' },
  { value: 'NEED_MORE_INFO', label: 'Cần bổ sung' },
  { value: 'REJECTED', label: 'Từ chối' },
]

export const SKILL_LABELS = {
  FIELD_VERIFY: 'Xác minh hiện trường',
  WAREHOUSE: 'Tiếp nhận/kiểm đếm',
  DRIVER: 'Lái xe/vận chuyển',
  FIRST_AID: 'Sơ cứu cơ bản',
  REPORTING: 'Lập báo cáo',
  COORDINATION: 'Điều phối đội',
  OTHER: 'Khác',
}

export const SKILL_OPTIONS = Object.entries(SKILL_LABELS).map(([value, label]) => ({ value, label }))

function labelFromOptions(options, value, fallback = 'Không áp dụng') {
  const code = String(value || '').trim()
  const found = options.find((item) => item.value === code)
  return found?.label || (code || fallback)
}

export function verifyStatusText(value) {
  if (String(value || '').trim() === 'NONE') return 'Không áp dụng'
  return labelFromOptions(VERIFY_OPTIONS, value, 'Không áp dụng')
}

export function availableStatusText(value) {
  return labelFromOptions(AVAILABLE_OPTIONS, value, 'Không xác định')
}

export function skillCodeText(value) {
  const code = String(value || '').trim()
  return SKILL_LABELS[code] || (code || 'Không áp dụng')
}

export function formatDateTime(value) {
  if (!value) return '—'
  return new Date(value).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric' })
}

export function formatRelative(value) {
  if (!value) return '—'
  const diff = Date.now() - new Date(value).getTime()
  if (diff < 60 * 1000) return 'Vừa xong'
  if (diff < 60 * 60 * 1000) return `${Math.floor(diff / (60 * 1000))} phút trước`
  if (diff < 24 * 60 * 60 * 1000) return `${Math.floor(diff / (60 * 60 * 1000))} giờ trước`
  return new Date(value).toLocaleDateString('vi-VN')
}

export function initials(name) {
  const clean = String(name || '').trim()
  if (!clean) return '?'
  return clean.split(/\s+/).map((item) => item[0]).slice(-2).join('').toUpperCase()
}

export function roleText(value) {
  if (value === 'ADMIN') return 'Quản trị viên'
  if (value === 'VOLUNTEER') return 'Tình nguyện viên'
  return 'Người dùng'
}
