import { authFetchJson } from '../../auth/api/authHttp'

export function createReliefRequest(payload) {
  return authFetchJson('/api/relief-requests', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
}

export function updateReliefRequest(requestId, payload) {
  return authFetchJson(`/api/relief-requests/${requestId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
}

export function uploadReliefRequestEvidence(kind, files) {
  const formData = new FormData()
  files.forEach((file) => formData.append('files', file))
  return authFetchJson(`/api/relief-requests/uploads?kind=${encodeURIComponent(kind)}`, {
    method: 'POST',
    body: formData,
  })
}

export function fetchMyReliefRequests() {
  return authFetchJson('/api/relief-requests/my')
}

