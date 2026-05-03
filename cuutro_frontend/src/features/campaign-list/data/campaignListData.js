export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080'

export const DEFAULT_PAGE_SIZE = 6

export const STATUS_LABELS = {
  DRAFT: 'Bản nháp',
  READY: 'Chờ mở',
  FUNDRAISING_OPEN: 'Đang mở gây quỹ',
  FUNDRAISING_CLOSED: 'Đã đóng gây quỹ',
  CLOSED: 'Đã kết thúc chiến dịch',
  OPERATING: 'Đang vận hành',
  ARCHIVED: 'Đã lưu trữ',
}

export const STATUS_OPTIONS = [
  { value: 'all', label: 'Tất cả trạng thái' },
  { value: 'FUNDRAISING_OPEN', label: 'Đang mở gây quỹ' },
  { value: 'CLOSED', label: 'Đã kết thúc chiến dịch' },
]

export const CATEGORY_OPTIONS = [
  { value: 'all', label: 'Tất cả loại' },
  { value: 'Khẩn cấp', label: 'Khẩn cấp' },
  { value: 'Y tế', label: 'Y tế' },
  { value: 'Giáo dục', label: 'Giáo dục' },
  { value: 'Cộng đồng', label: 'Cộng đồng' },
]
