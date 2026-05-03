import { authFetchJson } from '../../../auth/api/authHttp'

export async function fetchAdminCampaignCloseoutSummary(campaignId) {
  if (!campaignId) throw new Error('campaignId is required')
  return authFetchJson(`/api/admin/campaigns/${campaignId}/closeout/summary`, { method: 'GET' })
}

export async function reopenAdminCampaign(campaignId) {
  if (!campaignId) throw new Error('campaignId is required')
  await authFetchJson(`/api/admin/campaigns/${campaignId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: 'READY' }),
  })
  return authFetchJson(`/api/admin/campaigns/${campaignId}/open`, {
    method: 'POST',
  })
}

