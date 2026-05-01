import { authFetchJson } from '../../../auth/api/authHttp'

export async function fetchAdminCampaignCloseoutSummary(campaignId) {
  if (!campaignId) throw new Error('campaignId is required')
  return authFetchJson(`/api/admin/campaigns/${campaignId}/closeout/summary`, { method: 'GET' })
}

