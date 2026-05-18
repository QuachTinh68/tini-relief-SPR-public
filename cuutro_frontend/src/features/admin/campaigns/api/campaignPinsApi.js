import { authFetchJson } from '../../../auth/api/authHttp'

export async function fetchAdminCampaignPins() {
  const payload = await authFetchJson('/api/admin/campaigns/pins', { method: 'GET' })
  const ids = payload?.ids
  if (!Array.isArray(ids)) return []
  return ids.map((id) => String(id || '').trim()).filter(Boolean)
}

export async function setAdminCampaignPin(campaignId, pinned) {
  return authFetchJson(`/api/admin/campaigns/${campaignId}/pin`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ pinned: Boolean(pinned) }),
  })
}
