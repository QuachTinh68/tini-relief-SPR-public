const STATUS_META = {
  PLEDGED: { label: 'Chờ duyệt', cls: 'adn-status adn-status--pending' },
  NEED_MORE_INFO: { label: 'Cần bổ sung', cls: 'adn-status adn-status--pending' },
  PAID_PENDING_CONFIRM: { label: 'Chờ xác nhận tiền', cls: 'adn-status adn-status--pending' },
  SCHEDULED: { label: 'Đang vận chuyển', cls: 'adn-status adn-status--shipping' },
  RECEIVED_PENDING_CONFIRM: { label: 'Đang tiếp nhận', cls: 'adn-status adn-status--shipping' },
  CONFIRMED: { label: 'Đã nhận / Hoàn thành', cls: 'adn-status adn-status--done' },
  REJECTED: { label: 'Từ chối', cls: 'adn-status adn-status--rejected' },
  CANCELLED: { label: 'Đã hủy', cls: 'adn-status adn-status--rejected' },
  VERIFIED: { label: 'Đã đối soát', cls: 'adn-status adn-status--done' },
  PENDING: { label: 'Chờ đối soát', cls: 'adn-status adn-status--pending' },
}

export function statusLabel(code) {
  return STATUS_META[code]?.label || code || '-'
}

export default function StatusPill({ code }) {
  const meta = STATUS_META[code] || { label: code || '-', cls: 'adn-status' }
  return <span className={meta.cls}>{meta.label}</span>
}
