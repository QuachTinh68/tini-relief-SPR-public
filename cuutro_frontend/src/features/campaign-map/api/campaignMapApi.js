import { authFetchJson } from '../../auth/api/authHttp'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080'

function resolveImageUrl(value) {
  const raw = String(value || '').trim()
  if (!raw) return ''
  if (/^https?:\/\//i.test(raw)) return raw
  if (raw.startsWith('/')) return `${API_BASE_URL}${raw}`
  return `${API_BASE_URL}/${raw}`
}

function normalizeMapCampaign(raw) {
  const lat = Number(raw?.lat)
  const lng = Number(raw?.lng)
  const requested = Number(raw?.requested || 0)
  const received = Number(raw?.received || 0)
  return {
    id: String(raw?.id || ''),
    title: raw?.title || 'Chiến dịch cứu trợ',
    status: String(raw?.status || '').toUpperCase(),
    supportStatus: String(raw?.supportStatus || '').toUpperCase(),
    location: raw?.location || raw?.addressText || 'Chưa cập nhật địa điểm',
    addressText: raw?.addressText || '',
    lat: Number.isFinite(lat) ? lat : null,
    lng: Number.isFinite(lng) ? lng : null,
    categoryName: raw?.categoryName || 'Chưa phân loại',
    categoryCodes: Array.isArray(raw?.categoryCodes) ? raw.categoryCodes : [],
    imageUrl: resolveImageUrl(raw?.imageUrl),
    requested: Number.isFinite(requested) ? requested : 0,
    received: Number.isFinite(received) ? received : 0,
    donors: Number(raw?.donors || 0),
    fundraisingEndAt: raw?.fundraisingEndAt || null,
    updatedAt: raw?.updatedAt || null,
  }
}

export async function fetchCampaignMapItems(filters = {}) {
  const params = new URLSearchParams()
  if (filters?.q) params.set('q', String(filters.q).trim())
  if (filters?.category && filters.category !== 'all') params.set('category', String(filters.category))
  if (filters?.status && filters.status !== 'all') params.set('status', String(filters.status))
  if (Number.isFinite(filters?.minLat)) params.set('minLat', String(filters.minLat))
  if (Number.isFinite(filters?.maxLat)) params.set('maxLat', String(filters.maxLat))
  if (Number.isFinite(filters?.minLng)) params.set('minLng', String(filters.minLng))
  if (Number.isFinite(filters?.maxLng)) params.set('maxLng', String(filters.maxLng))
  params.set('limit', String(filters?.limit || 800))

  const endpoint = `/api/campaigns/map?${params.toString()}`
  const rows = await authFetchJson(endpoint, { method: 'GET' }, { skipAuth: true })
  if (!Array.isArray(rows)) return []
  return rows.map(normalizeMapCampaign).filter((row) => Number.isFinite(row.lat) && Number.isFinite(row.lng))
}

export async function fetchCampaignMapSummary() {
  const row = await authFetchJson('/api/campaigns/map-summary', { method: 'GET' }, { skipAuth: true })
  return {
    total: Number(row?.total || 0),
    active: Number(row?.active || 0),
    targetReached: Number(row?.targetReached || 0),
    closed: Number(row?.closed || 0),
  }
}
