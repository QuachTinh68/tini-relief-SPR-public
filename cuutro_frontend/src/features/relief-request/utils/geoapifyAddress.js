const GEOAPIFY_BASE = 'https://api.geoapify.com/v1/geocode'

/** Trùng mặc định với LocationPicker (Huế) — ưu tiên kết quả trong VN */
const DEFAULT_BIAS_LON = 107.5909
const DEFAULT_BIAS_LAT = 16.4637

function getApiKey() {
  return String(import.meta.env.VITE_GEOAPIFY_API_KEY || '').trim()
}

export function isGeoapifyConfigured() {
  return Boolean(getApiKey())
}

/**
 * Chuẩn hóa chuỗi gõ/ghép từ gợi ý để Geoapify khớp tốt hơn (bỏ hậu tố nước, NBSP, khoảng trắng).
 */
export function normalizeAddressSearchQuery(raw) {
  let s = String(raw || '').replace(/\u00a0/g, ' ').trim()
  s = s.replace(/\s+/g, ' ')
  s = s.replace(/\s*,\s*Việt Nam\s*$/iu, '')
  s = s.replace(/\s*,\s*Vietnam\s*$/iu, '')
  return s.trim()
}

/** @param {number | undefined} lon @param {number | undefined} lat */
function biasProximityParam(lon, lat) {
  const ln = Number(lon)
  const la = Number(lat)
  if (Number.isFinite(ln) && Number.isFinite(la)) {
    return `proximity:${ln},${la}`
  }
  return `proximity:${DEFAULT_BIAS_LON},${DEFAULT_BIAS_LAT}`
}

/** @param {Record<string, unknown>} r */
function suggestSublabel(r) {
  const parts = [
    r.suburb || r.district,
    r.city || r.town || r.village,
    r.state,
    r.postcode,
  ]
    .map((x) => String(x || '').trim())
    .filter(Boolean)
  const uniq = [...new Set(parts)]
  const line = uniq.join(' · ')
  const main = String(r.formatted || '').trim()
  if (!line) return ''
  if (main.includes(line)) return ''
  return line
}

/** @param {Record<string, unknown>} r @param {number} index */
function normalizeResult(r, index) {
  const lat = Number(r.lat)
  const lon = Number(r.lon)
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null
  const formatted = String(r.formatted || r.address_line1 || '').trim() || 'Địa điểm'
  const id =
    r.place_id != null
      ? String(r.place_id)
      : `ga-${lat}-${lon}-${index}`
  return {
    id,
    label: formatted,
    sublabel: suggestSublabel(r),
    lat,
    lng: lon,
    formatted,
    raw: r,
  }
}

function dedupeSuggestions(list) {
  const key = (x) => `${x.formatted}|${x.lat.toFixed(5)}|${x.lng.toFixed(5)}`
  const seen = new Set()
  return list.filter((item) => {
    const k = key(item)
    if (seen.has(k)) return false
    seen.add(k)
    return true
  })
}

/**
 * Autocomplete — filter Việt Nam + bias proximity (theo ghim bản đồ nếu có).
 * @param {string} text
 * @param {{ signal?: AbortSignal, limit?: number, biasLat?: number, biasLng?: number }} [options]
 */
export async function searchGeoapifyAutocomplete(text, options = {}) {
  const apiKey = getApiKey()
  if (!apiKey) return []

  const q = normalizeAddressSearchQuery(text)
  if (q.length < 3) return []

  const limit = Number.isFinite(options.limit) ? Math.min(10, Math.max(1, options.limit)) : 8

  const url = new URL(`${GEOAPIFY_BASE}/autocomplete`)
  url.searchParams.set('text', q)
  url.searchParams.set('filter', 'countrycode:vn')
  url.searchParams.set('bias', biasProximityParam(options.biasLng, options.biasLat))
  url.searchParams.set('limit', String(limit))
  url.searchParams.set('format', 'json')
  url.searchParams.set('lang', 'vi')
  url.searchParams.set('apiKey', apiKey)

  const res = await fetch(url.toString(), {
    method: 'GET',
    headers: { Accept: 'application/json' },
    signal: options.signal,
  })
  if (!res.ok) return []

  const data = await res.json()
  const results = Array.isArray(data?.results) ? data.results : []

  const mapped = results
    .map((row, i) => normalizeResult(row, i))
    .filter(Boolean)
  return dedupeSuggestions(mapped)
}

/**
 * Geocode theo chuỗi (nút Ghim / Enter).
 * @param {string} text
 * @param {{ signal?: AbortSignal, biasLat?: number, biasLng?: number }} [options]
 * @returns {Promise<{ lat: number, lng: number, formatted: string } | null>}
 */
export async function geocodeGeoapifySearch(text, options = {}) {
  const apiKey = getApiKey()
  if (!apiKey) return null

  const q = normalizeAddressSearchQuery(text)
  if (q.length < 3) return null

  const url = new URL(`${GEOAPIFY_BASE}/search`)
  url.searchParams.set('text', q)
  url.searchParams.set('filter', 'countrycode:vn')
  url.searchParams.set('bias', biasProximityParam(options.biasLng, options.biasLat))
  url.searchParams.set('format', 'json')
  url.searchParams.set('lang', 'vi')
  url.searchParams.set('limit', '1')
  url.searchParams.set('apiKey', apiKey)

  const res = await fetch(url.toString(), {
    method: 'GET',
    headers: { Accept: 'application/json' },
    signal: options.signal,
  })
  if (!res.ok) return null

  const data = await res.json()
  const row = data?.results?.[0]
  const norm = row ? normalizeResult(row, 0) : null
  if (!norm) return null
  return { lat: norm.lat, lng: norm.lng, formatted: norm.formatted }
}
