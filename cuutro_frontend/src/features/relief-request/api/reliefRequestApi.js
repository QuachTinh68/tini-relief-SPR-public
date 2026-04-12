import { authFetchJson } from '../../auth/api/authHttp'

export function createReliefRequest(payload) {
  return authFetchJson('/api/relief-requests', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
}

export function fetchMyReliefRequests() {
  return authFetchJson('/api/relief-requests/my')
}

