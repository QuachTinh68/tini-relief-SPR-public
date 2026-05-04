import { authFetchJson } from '../../../auth/api/authHttp'

function qs(params) {
  const search = new URLSearchParams()
  Object.entries(params).forEach(([k, v]) => {
    if (v === undefined || v === null || v === '') return
    search.set(k, String(v))
  })
  return search.toString()
}

export async function fetchAdminProcessList({ tab, kind, q, page, size }) {
  const query = qs({ tab, kind, q, page, size })
  return authFetchJson(`/api/admin/donations/process?${query}`, { method: 'GET' })
}

export async function fetchAdminCashList({ q, dateFrom, dateTo, page, size }) {
  const query = qs({ q, dateFrom, dateTo, page, size })
  return authFetchJson(`/api/admin/donations/cash?${query}`, { method: 'GET' })
}

export async function fetchAdminDonationDetail(donationId) {
  return authFetchJson(`/api/admin/donations/${donationId}`, { method: 'GET' })
}

export async function updateAdminDonationStatus(donationId, statusCode) {
  return authFetchJson(`/api/admin/donations/${donationId}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ statusCode }),
  })
}

export async function updateAdminDonationItemQty(donationId, itemId, pledgedQty) {
  return authFetchJson(`/api/admin/donations/${donationId}/items/${itemId}/qty`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ pledgedQty }),
  })
}

export async function patchAdminDonationItemLineStatus(donationId, itemId, statusCode) {
  return authFetchJson(`/api/admin/donations/${donationId}/items/${itemId}/line-status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ statusCode }),
  })
}
