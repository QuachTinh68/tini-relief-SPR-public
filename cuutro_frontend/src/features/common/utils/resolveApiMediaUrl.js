const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080').replace(/\/+$/, '')

/**
 * Đường dẫn media từ API (vd. /media/campaigns/x.jpg) phải gắn host backend;
 * nếu không, dev (Vite) sẽ gọi nhầm localhost:5173/media/...
 */
export function resolveApiMediaUrl(url) {
  const raw = String(url || '').trim()
  if (!raw) return ''
  if (/^https?:\/\//i.test(raw)) return raw
  if (raw.startsWith('/')) return `${API_BASE_URL}${raw}`
  return `${API_BASE_URL}/${raw}`
}
