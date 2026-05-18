import { authFetchJson } from '../../auth/api/authHttp'
import { API_BASE_URL } from '../data/campaignListData'

export async function fetchTopOpenCampaigns(limit = 3) {
  const payload = await authFetchJson(`${API_BASE_URL}/api/campaigns/top-open?limit=${limit}`, undefined, {
    skipAuth: true,
  })
  return Array.isArray(payload) ? payload : []
}
