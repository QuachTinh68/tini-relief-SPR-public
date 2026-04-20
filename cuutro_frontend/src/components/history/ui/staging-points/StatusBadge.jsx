const CLASS_BY_STATUS = {
  ACTIVE: 'sp-badge success',
  SETUP_PENDING: 'sp-badge warning',
}

const LABEL_BY_STATUS = {
  ACTIVE: 'Đang hoạt động',
  SETUP_PENDING: 'Chờ cấu hình',
}

export default function StatusBadge({ status }) {
  const code = String(status || 'SETUP_PENDING').toUpperCase()
  return <span className={CLASS_BY_STATUS[code] || 'sp-badge muted'}>{LABEL_BY_STATUS[code] || code}</span>
}
