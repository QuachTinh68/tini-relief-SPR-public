export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080'

export const DEFAULT_PAGE_SIZE = 6

export const STATUS_LABELS = {
  DRAFT: 'Bản nháp',
  READY: 'Chờ mở',
  FUNDRAISING_OPEN: 'Đang mở',
  FUNDRAISING_CLOSED: 'Đã đóng gây quỹ',
  CLOSED: 'Đã kết thúc',
  OPERATING: 'Đang vận hành',
  ARCHIVED: 'Đã kết thúc (lưu trữ)',
}

export const STATUS_OPTIONS = [
  { value: 'all', label: 'Tất cả trạng thái' },
  { value: 'READY', label: 'Chờ mở' },
  { value: 'FUNDRAISING_OPEN', label: 'Đang mở (kêu gọi)' },
  { value: 'FUNDRAISING_CLOSED', label: 'Đã đóng gây quỹ' },
  { value: 'OPERATING', label: 'Đang vận hành' },
  { value: 'CLOSED', label: 'Đã kết thúc' },
  { value: 'ARCHIVED', label: 'Đã lưu trữ' },
]

export const CATEGORY_OPTIONS = [
  { value: 'all', label: 'Tất cả loại' },
  { value: 'Khẩn cấp', label: 'Khẩn cấp' },
  { value: 'Y tế', label: 'Y tế' },
  { value: 'Giáo dục', label: 'Giáo dục' },
  { value: 'Cộng đồng', label: 'Cộng đồng' },
]
