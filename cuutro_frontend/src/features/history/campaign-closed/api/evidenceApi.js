import { authFetchJson, authFetch } from '../../../auth/api/authHttp'

export async function fetchAdminCampaignCloseoutEvidence(campaignId) {
  return authFetchJson(`/api/admin/campaigns/${campaignId}/closeout/evidence`, { method: 'GET' })
}

export async function uploadAdminCampaignCloseoutEvidence(campaignId, files) {
  const form = new FormData()
  Array.from(files || []).forEach((f) => form.append('files', f))
  const res = await authFetch(`/api/admin/campaigns/${campaignId}/closeout/evidence`, { method: 'POST', body: form })
  if (!res.ok) throw new Error('Upload failed')
  return res.json()
}

export async function patchAdminCampaignCloseoutEvidence(campaignId, evidenceId, body) {
  return authFetchJson(`/api/admin/campaigns/${campaignId}/closeout/evidence/${evidenceId}`, {
    method: 'PATCH',
    body: JSON.stringify(body || {}),
    headers: { 'Content-Type': 'application/json' },
  })
}

export async function deleteAdminCampaignCloseoutEvidence(campaignId, evidenceId) {
  return authFetchJson(`/api/admin/campaigns/${campaignId}/closeout/evidence/${evidenceId}`, { method: 'DELETE' })
}

