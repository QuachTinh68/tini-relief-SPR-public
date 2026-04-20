import { authFetchJson } from '../../../auth/api/authHttp'

function qs(params) {
  const search = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') return
    search.set(key, String(value))
  })
  return search.toString()
}

function normalizeListItem(raw) {
  const n = Number(raw?.campaignCount)
  return {
    id: String(raw?.id || ''),
    name: raw?.name || '',
    addressText: raw?.addressText || '',
    campaignCount: Number.isFinite(n) && n >= 0 ? Math.floor(n) : 0,
    volunteerName: raw?.volunteerName || '',
    volunteerPhone: raw?.volunteerPhone || '',
    lastReceivedAt: raw?.lastReceivedAt || null,
  }
}

function normalizeDetail(raw) {
  const campaignLinks = Array.isArray(raw?.campaignLinks)
    ? raw.campaignLinks.map((item) => ({
      campaignId: item?.campaignId ? String(item.campaignId) : '',
      campaignName: item?.campaignName || '',
      campaignStatus: String(item?.campaignStatus || 'READY').toUpperCase(),
      roleCode: item?.roleCode || 'warehouse_keeper',
      allocationTons: Number(item?.allocationTons || 0),
      allocationPercent: Number(item?.allocationPercent || 0),
    }))
    : []
  const stockItems = Array.isArray(raw?.stockItems)
    ? raw.stockItems.map((item) => ({
      itemId: item?.itemId ? String(item.itemId) : '',
      itemName: item?.itemName || '',
      unit: item?.unit || '',
      qty: Number(item?.qty || 0),
      allocations: Array.isArray(item?.allocations)
        ? item.allocations.map((row) => ({
          campaignId: row?.campaignId ? String(row.campaignId) : '',
          campaignName: row?.campaignName || '',
          qty: Number(row?.qty || 0),
          percent: Number(row?.percent || 0),
        }))
        : [],
    }))
    : []
  return {
    id: String(raw?.id || ''),
    name: raw?.name || '',
    addressText: raw?.addressText || '',
    lat: raw?.lat != null ? Number(raw.lat) : null,
    lng: raw?.lng != null ? Number(raw.lng) : null,
    contactName: raw?.contactName || '',
    contactPhone: raw?.contactPhone || '',
    capacityTons: raw?.capacityTons != null ? Number(raw.capacityTons) : 0,
    note: raw?.note || '',
    requiresVolunteer: Boolean(raw?.requiresVolunteer),
    campaignLinks,
    stockItems,
  }
}

/** Danh sách chiến dịch (id + tên) cho bộ lọc / form — không phụ thuộc dòng trong bảng điểm tập kết. */
export async function fetchAdminStagingCampaignOptions() {
  const data = await authFetchJson('/api/admin/staging-points/lookup/campaigns', { method: 'GET' })
  if (!Array.isArray(data)) return []
  return data
    .map((row) => ({
      value: row?.id ? String(row.id) : '',
      label: row?.name || '',
    }))
    .filter((o) => o.value)
}

export async function fetchAdminStagingPoints({ campaignId, q, page, size }) {
  const unassigned = campaignId === 'UNASSIGNED' ? 'true' : ''
  const query = qs({ campaignId: campaignId === 'UNASSIGNED' ? '' : campaignId, unassigned, q, page, size })
  const data = await authFetchJson(`/api/admin/staging-points?${query}`, { method: 'GET' })
  return {
    stats: {
      totalCount: Number(data?.stats?.totalCount ?? 0),
      activeCount: Number(data?.stats?.activeCount ?? 0),
      setupCount: Number(data?.stats?.setupCount ?? 0),
    },
    items: Array.isArray(data?.items) ? data.items.map(normalizeListItem) : [],
    total: Number(data?.total || 0),
    page: Number(data?.page || 0),
    size: Number(data?.size || size || 8),
  }
}

export async function fetchAdminStagingPointDetail(pointId) {
  const data = await authFetchJson(`/api/admin/staging-points/${pointId}`, { method: 'GET' })
  return normalizeDetail(data)
}

export async function createAdminStagingPoint(payload) {
  return authFetchJson('/api/admin/staging-points', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
}

export async function updateAdminStagingPoint(pointId, payload) {
  return authFetchJson(`/api/admin/staging-points/${pointId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
}

export async function deleteAdminStagingPoint(pointId) {
  return authFetchJson(`/api/admin/staging-points/${pointId}`, {
    method: 'DELETE',
  })
}
