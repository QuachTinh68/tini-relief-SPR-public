import { authFetchJson } from '../../auth/api/authHttp'
import { API_BASE_URL } from '../data/campaignListData'

export async function fetchFeaturedPinnedCampaigns() {
  const payload = await authFetchJson(`${API_BASE_URL}/api/campaigns/featured`, undefined, {
    skipAuth: true,
  })
  return Array.isArray(payload) ? payload : []
}
