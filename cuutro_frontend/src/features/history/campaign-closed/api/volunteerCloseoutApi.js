import { authFetchJson, authFetch } from '../../../auth/api/authHttp'

export async function fetchVolunteerCloseoutAssignedCampaigns() {
  return authFetchJson('/api/volunteer/campaigns/closeout-assigned', { method: 'GET' })
}

export async function fetchVolunteerCampaignCloseoutSummary(campaignId) {
  if (!campaignId) throw new Error('campaignId is required')
  return authFetchJson(`/api/volunteer/campaigns/${campaignId}/closeout/summary`, { method: 'GET' })
}

export async function fetchVolunteerCampaignCloseoutEvidence(campaignId) {
  if (!campaignId) throw new Error('campaignId is required')
  return authFetchJson(`/api/volunteer/campaigns/${campaignId}/closeout/evidence`, { method: 'GET' })
}

export async function uploadVolunteerCampaignCloseoutEvidence(campaignId, files) {
  const form = new FormData()
  Array.from(files || []).forEach((f) => form.append('files', f))
  const res = await authFetch(`/api/volunteer/campaigns/${campaignId}/closeout/evidence`, { method: 'POST', body: form })
  if (!res.ok) throw new Error('Upload failed')
  return res.json()
}

export async function patchVolunteerCampaignCloseoutEvidence(campaignId, evidenceId, body) {
  return authFetchJson(`/api/volunteer/campaigns/${campaignId}/closeout/evidence/${evidenceId}`, {
    method: 'PATCH',
    body: JSON.stringify(body || {}),
    headers: { 'Content-Type': 'application/json' },
  })
}

export async function deleteVolunteerCampaignCloseoutEvidence(campaignId, evidenceId) {
  return authFetchJson(`/api/volunteer/campaigns/${campaignId}/closeout/evidence/${evidenceId}`, { method: 'DELETE' })
}

export async function fetchVolunteerCampaignCloseoutReportData(campaignId) {
  if (!campaignId) throw new Error('campaignId is required')
  return authFetchJson(`/api/volunteer/campaigns/${campaignId}/closeout/report-data`, { method: 'GET' })
}

export async function submitVolunteerCampaignCloseoutReport(campaignId, { file, title, summary = '', reportType = 'FINAL_REPORT', note = '' } = {}) {
  if (!campaignId) throw new Error('campaignId is required')
  if (!file) throw new Error('file is required')
  if (!title) throw new Error('title is required')
  const form = new FormData()
  form.append('file', file)
  form.append('title', title)
  if (summary != null) form.append('summary', summary)
  if (reportType != null) form.append('reportType', reportType)
  if (note != null) form.append('note', note)
  const res = await authFetch(`/api/volunteer/campaigns/${campaignId}/campaign-reports`, { method: 'POST', body: form })
  if (!res.ok) throw new Error('Submit report failed')
  return res.json()
}
