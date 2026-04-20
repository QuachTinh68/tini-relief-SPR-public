import { authFetchJson } from '../../../auth/api/authHttp'

function qs(params) {
  const search = new URLSearchParams()
  Object.entries(params).forEach(([k, v]) => {
    if (v === undefined || v === null || v === '') return
    search.set(k, String(v))
  })
  return search.toString()
}

export async function fetchAdminCampaignKpi() {
  return authFetchJson('/api/admin/campaigns/kpi', { method: 'GET' })
}

/**
 * Danh sách chiến dịch (dữ liệu DB) — cùng endpoint công khai, gọi kèm session admin nếu có.
 */
export async function fetchCampaignsPage({ status, category, search, page, size }) {
  const query = qs({ status, category, search, page, size })
  return authFetchJson(`/api/campaigns?${query}`, { method: 'GET' })
}

export async function postCampaignFromReliefRequest(requestId) {
  return authFetchJson(`/api/admin/campaigns/from-request/${requestId}`, {
    method: 'POST',
  })
}
