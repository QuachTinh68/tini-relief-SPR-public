import { authFetchJson } from '../../auth/api/authHttp'

export function fetchRequestHistoryList() {
  return authFetchJson('/api/relief-requests/my')
}

export function fetchRequestHistoryDetail(requestId) {
  return authFetchJson(`/api/relief-requests/${requestId}`)
}

