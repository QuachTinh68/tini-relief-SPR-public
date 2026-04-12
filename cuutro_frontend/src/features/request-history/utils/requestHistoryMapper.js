import {
  getReliefRequestStatusLabel,
  normalizeReliefRequestStatus,
} from '../../common/constants/reliefRequestStatus'

function normalizeText(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

export function normalizeRequestStatus(value) {
  return normalizeReliefRequestStatus(value)
}

export function resolveArea(addressText) {
  const text = String(addressText || '')
  if (!text) return '—'
  const parts = text.split(',').map((part) => part.trim()).filter(Boolean)
  return parts[parts.length - 1] || text
}

export function statusLabel(status) {
  return getReliefRequestStatusLabel(status)
}

export function severityLabel(severity) {
  const upper = String(severity || '').toUpperCase()
  const map = {
    CRITICAL: 'Đặc biệt khẩn',
    HIGH: 'Cao',
    MEDIUM: 'Vừa',
    LOW: 'Thấp',
  }
  return map[upper] || 'Vừa'
}

export function toHistoryListItem(row) {
  return {
    id: row.id,
    code: row.code || `YC-${String(row.id || '').replace(/-/g, '').slice(0, 8).toUpperCase()}`,
    status: normalizeRequestStatus(row.status),
    title: row.title || 'Yêu cầu cứu trợ',
    severity: String(row.severity || 'MEDIUM').toUpperCase(),
    addressText: row.addressText || row.address_text || '',
    area: resolveArea(row.addressText || row.address_text || ''),
    createdAt: row.createdAt || row.created_at || null,
    updatedAt: row.updatedAt || row.updated_at || row.createdAt || row.created_at || null,
  }
}

export function matchesQuery(item, query) {
  if (!query) return true
  const haystack = normalizeText(`${item.code} ${item.title} ${item.addressText} ${item.area}`)
  return haystack.includes(normalizeText(query))
}

