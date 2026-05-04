import { authFetchJson } from '../../../auth/api/authHttp'

export function fetchVolunteerReceiptMeta() {
  return authFetchJson('/api/volunteer/receipts/meta')
}

export function createVolunteerReceipt(payload) {
  return authFetchJson('/api/volunteer/receipts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
}

export function searchVolunteerVatPham(q, size = 20) {
  const search = new URLSearchParams()
  if (q != null) search.set('q', String(q))
  search.set('size', String(size))
  return authFetchJson(`/api/volunteer/receipts/vat-pham?${search.toString()}`)
}

export function fetchVolunteerCampaignNeeds(campaignId) {
  const search = new URLSearchParams()
  search.set('campaignId', String(campaignId || ''))
  return authFetchJson(`/api/volunteer/receipts/campaign-needs?${search.toString()}`)
}

export function createVolunteerOnsiteDonation(payload) {
  return authFetchJson('/api/volunteer/onsite-donations', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
}

