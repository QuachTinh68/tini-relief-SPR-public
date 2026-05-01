import { authFetchJson } from '../../../auth/api/authHttp'

export async function fetchAdminCampaignCloseoutReportData(campaignId) {
  return authFetchJson(`/api/admin/campaigns/${campaignId}/closeout/report-data`, { method: 'GET' })
}

