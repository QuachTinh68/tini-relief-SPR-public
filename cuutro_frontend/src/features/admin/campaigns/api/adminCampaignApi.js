import { authFetchJson } from '../../../auth/api/authHttp'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080'

export function buildAdminCampaignDetailUrl(campaignId) {
  return `${API_BASE_URL}/api/admin/campaigns/${campaignId}/detail`
}

export async function fetchAdminCampaignDetail(campaignId) {
  return authFetchJson(buildAdminCampaignDetailUrl(campaignId))
}

export async function patchAdminCampaign(campaignId, body) {
  return authFetchJson(`${API_BASE_URL}/api/admin/campaigns/${campaignId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}

export async function postOpenCampaign(campaignId) {
  return authFetchJson(`${API_BASE_URL}/api/admin/campaigns/${campaignId}/open`, {
    method: 'POST',
  })
}

export async function postCampaignOpenNotification(campaignId, body) {
  return authFetchJson(`${API_BASE_URL}/api/admin/campaigns/${campaignId}/open-notifications/send`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}

export async function uploadCampaignCover(campaignId, file) {
  const form = new FormData()
  form.append('file', file)
  return authFetchJson(`${API_BASE_URL}/api/admin/campaigns/${campaignId}/cover`, {
    method: 'POST',
    body: form,
  })
}

export async function clearCampaignCover(campaignId) {
  return authFetchJson(`${API_BASE_URL}/api/admin/campaigns/${campaignId}/cover`, {
    method: 'DELETE',
  })
}

export async function linkCampaignStagingPoint(campaignId, stagingPointId) {
  return authFetchJson(`${API_BASE_URL}/api/admin/campaigns/${campaignId}/staging-points/link`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ stagingPointId, forceReassign: false }),
  })
}

export async function unlinkCampaignStagingPoint(campaignId, stagingPointId) {
  return authFetchJson(`${API_BASE_URL}/api/admin/campaigns/${campaignId}/staging-points/unlink`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ stagingPointId }),
  })
}
