export function needKindCode(kind) {
  const k = String(kind || '').trim().toUpperCase()
  return k || '—'
}

export function parseAmountNumber(raw) {
  if (raw == null || raw === '') return null
  const s = String(raw).trim()
  if (!s) return null
  const normalized = s.replace(/\./g, '').replace(/,/g, '')
  const n = Number(normalized)
  return Number.isFinite(n) ? n : null
}

export function formatNeedValueLine(need) {
  const kind = String(need?.kind || '').toUpperCase()
  const amountNum = parseAmountNumber(need?.amount)
  if (kind === 'CASH' && amountNum != null) {
    return `${new Intl.NumberFormat('vi-VN').format(amountNum)} VNĐ`
  }
  const qty = need?.qty != null && String(need.qty).trim() !== '' ? String(need.qty).trim() : ''
  const unit = need?.unit != null && String(need.unit).trim() !== '' ? String(need.unit).trim() : ''
  if (qty || unit) return [qty, unit].filter(Boolean).join(' ')
  if (amountNum != null) return `${new Intl.NumberFormat('vi-VN').format(amountNum)} VNĐ`
  return ''
}
