export function severityMeta(severity) {
  const upper = String(severity || '').toUpperCase()
  if (upper === 'CRITICAL') return { label: 'Đặc biệt khẩn', cls: 'urgency-critical' }
  if (upper === 'HIGH') return { label: 'Cao', cls: 'urgency-high' }
  if (upper === 'LOW') return { label: 'Thấp', cls: 'urgency-low' }
  return { label: 'Vừa', cls: 'urgency-medium' }
}

export function formatDateTime(value) {
  if (!value) return '—'
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return '—'
  return parsed.toLocaleString('vi-VN')
}

export function senderTypeLabel(value) {
  return String(value || '').toLowerCase() === 'organization' ? 'Tổ chức' : 'Cá nhân'
}

