import { authFetchJson } from '../../auth/api/authHttp'

export function fetchVolunteerAssignedCampaigns() {
  return authFetchJson('/api/volunteer/campaigns/assigned')
}

export function fetchCampaignOverviewDetail(campaignId) {
  return authFetchJson(`/api/campaigns/${campaignId}`)
}

export function closeVolunteerCampaign(campaignId) {
  return authFetchJson(`/api/volunteer/campaigns/${campaignId}/close`, { method: 'PATCH' })
}

export function fetchVolunteerDonationProcess(params = {}) {
  const search = new URLSearchParams()
  if (params.tab) search.set('tab', params.tab)
  if (params.kind) search.set('kind', params.kind)
  if (params.q != null) search.set('q', params.q)
  search.set('page', String(params.page ?? 0))
  search.set('size', String(params.size ?? 200))
  return authFetchJson(`/api/volunteer/donations/process?${search.toString()}`)
}

export function fetchVolunteerDonationCash(params = {}) {
  const search = new URLSearchParams()
  if (params.q != null) search.set('q', params.q)
  if (params.dateFrom) search.set('dateFrom', params.dateFrom)
  if (params.dateTo) search.set('dateTo', params.dateTo)
  search.set('page', String(params.page ?? 0))
  search.set('size', String(params.size ?? 200))
  return authFetchJson(`/api/volunteer/donations/cash?${search.toString()}`)
}

export function patchVolunteerDonationItemLineStatus(donationId, itemId, statusCode) {
  return authFetchJson(`/api/volunteer/donations/${donationId}/items/${itemId}/line-status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ statusCode }),
  })
}

export function fetchVolunteerDonationDetail(donationId) {
  return authFetchJson(`/api/volunteer/donations/${donationId}`)
}

export function confirmVolunteerDonation(donationId) {
  return authFetchJson(`/api/volunteer/donations/${donationId}/confirm`, { method: 'PATCH' })
}

export function updateVolunteerDonationStatus(donationId, statusCode) {
  return authFetchJson(`/api/volunteer/donations/${donationId}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ statusCode }),
  })
}

export function updateVolunteerDonationItemQty(donationId, itemId, pledgedQty) {
  return authFetchJson(`/api/volunteer/donations/${donationId}/items/${itemId}/qty`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ pledgedQty }),
  })
}
