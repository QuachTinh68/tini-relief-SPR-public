export function formatMoneyVnd(value) {
  const n = Number(value || 0)
  return `${n.toLocaleString('vi-VN')} đ`
}

/** ISO instant -> datetime-local string (local) */
export function instantToDatetimeLocal(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  const pad = (x) => String(x).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

/** datetime-local -> ISO string (interpreted as local time) */
export function datetimeLocalToInstantString(local) {
  if (!local || !String(local).trim()) return null
  const d = new Date(local)
  if (Number.isNaN(d.getTime())) return null
  return d.toISOString()
}

export function resolveMediaUrl(url) {
  const raw = (url || '').trim()
  if (!raw) return ''
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080'
  if (/^https?:\/\//i.test(raw)) return raw
  if (raw.startsWith('/')) return `${API_BASE_URL}${raw}`
  return `${API_BASE_URL}/${raw}`
}
