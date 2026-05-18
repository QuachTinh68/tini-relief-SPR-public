import { authFetchJson } from '../../auth/api/authHttp'

function postJson(path, body, options = {}) {
  return authFetchJson(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  }, options)
}

export function createCashDonation(payload, options = {}) {
  return postJson('/api/donations/cash', payload, { skipAuth: true, retryOn401: false, ...options })
}

export function fetchCashPaymentStatus(donationId) {
  return authFetchJson(`/api/donations/cash/${donationId}/payment-status`, { method: 'GET' }, { skipAuth: true })
}

export function createGoodsDonation(payload) {
  return postJson('/api/donations/goods', payload)
}

export function createVehicleDonation(payload) {
  return postJson('/api/donations/vehicle', payload)
}

export function fetchMyDonations() {
  return authFetchJson('/api/donations/my', { method: 'GET' })
}

export function fetchMyDonationSummary() {
  return authFetchJson('/api/donations/my/summary', { method: 'GET' })
}

export function confirmMyDonationItemSent(donationId, donationItemId) {
  return authFetchJson(`/api/donations/${donationId}/items/${donationItemId}/confirm-sent`, { method: 'PATCH' })
}

export function cancelMyDonationRegistration(donationId, donationItemId) {
  return authFetchJson(`/api/donations/${donationId}/items/${donationItemId}/cancel-registration`, { method: 'PATCH' })
}

