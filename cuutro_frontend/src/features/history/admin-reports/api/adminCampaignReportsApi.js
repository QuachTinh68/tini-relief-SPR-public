import { authFetchJson } from '../../../auth/api/authHttp'

function toQuery(params = {}) {
  const sp = new URLSearchParams()
  Object.entries(params).forEach(([k, v]) => {
    if (v == null) return
    const s = String(v).trim()
    if (!s) return
    sp.set(k, s)
  })
  const q = sp.toString()
  return q ? `?${q}` : ''
}

export function fetchAdminCampaignReportsList(filters) {
  return authFetchJson(`/api/admin/campaign-reports${toQuery(filters)}`)
}

export function fetchAdminCampaignReportDetail(reportId) {
  return authFetchJson(`/api/admin/campaign-reports/${reportId}`)
}

export function createAdminCampaignReportFromSnapshot(campaignId, body) {
  return authFetchJson(`/api/admin/campaigns/${campaignId}/campaign-reports`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body ?? {}),
  })
}

export function uploadAdminCampaignReportVersion(reportId, { file, note } = {}) {
  const form = new FormData()
  form.append('file', file)
  if (note != null) form.append('note', note)
  return authFetchJson(`/api/admin/campaign-reports/${reportId}/upload-version`, {
    method: 'POST',
    body: form,
  })
}

export function approveAdminCampaignReport(reportId, body) {
  return authFetchJson(`/api/admin/campaign-reports/${reportId}/approve`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body ?? {}),
  })
}

export function needMoreInfoAdminCampaignReport(reportId, body) {
  return authFetchJson(`/api/admin/campaign-reports/${reportId}/need-more-info`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body ?? {}),
  })
}

export function rejectAdminCampaignReport(reportId, body) {
  return authFetchJson(`/api/admin/campaign-reports/${reportId}/reject`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body ?? {}),
  })
}

export function publishAdminCampaignReport(reportId, body) {
  return authFetchJson(`/api/admin/campaign-reports/${reportId}/publish`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body ?? {}),
  })
}

export function unpublishAdminCampaignReport(reportId, body) {
  return authFetchJson(`/api/admin/campaign-reports/${reportId}/unpublish`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body ?? {}),
  })
}

export function setAdminCampaignReportPublicSafe(reportId, publicSafe) {
  return authFetchJson(`/api/admin/campaign-reports/${reportId}/public-safe`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ publicSafe: Boolean(publicSafe) }),
  })
}

export function deleteAdminCampaignReport(reportId) {
  return authFetchJson(`/api/admin/campaign-reports/${reportId}`, { method: 'DELETE' })
}

