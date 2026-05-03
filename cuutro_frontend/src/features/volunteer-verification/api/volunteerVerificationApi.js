import { normalizeAdminReliefRequestDetail } from '../../admin/requests/api/adminReliefRequestsApi'
import { authFetchJson } from '../../auth/api/authHttp'

function toQuery(params) {
  const search = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') return
    search.set(key, String(value))
  })
  return search.toString()
}

export function fetchVolunteerVerificationRequests({ q = '', page = 0, size = 10 }) {
  const query = toQuery({ q, page, size })
  return authFetchJson(`/api/volunteer/verification-requests${query ? `?${query}` : ''}`)
}

export function fetchVolunteerVerificationDetail(requestId) {
  return authFetchJson(`/api/volunteer/verification-requests/${requestId}`)
}

/** Same shape as admin request detail — for the shared admin edit form */
export async function fetchVolunteerVerificationReliefEditDetail(requestId) {
  const data = await authFetchJson(`/api/volunteer/verification-requests/${requestId}/relief-edit`, { method: 'GET' })
  return normalizeAdminReliefRequestDetail(data)
}

export async function patchVolunteerVerificationReliefEdit(requestId, payload) {
  const data = await authFetchJson(`/api/volunteer/verification-requests/${requestId}/relief-edit`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  return normalizeAdminReliefRequestDetail(data)
}

export function saveVolunteerVerificationDraft(requestId, payload) {
  return authFetchJson(`/api/volunteer/verification-requests/${requestId}/draft`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
}

export function submitVolunteerVerificationReport(requestId, payload) {
  return authFetchJson(`/api/volunteer/verification-requests/${requestId}/submit`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
}

export function doVolunteerVerificationAction(requestId, actionCode, note = '') {
  return authFetchJson(`/api/volunteer/verification-requests/${requestId}/actions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ actionCode, note }),
  })
}

/** Multipart: kind `image` | `doc` (video/PDF/docs). Returns `{ evidence: [...] }`. */
export function uploadVolunteerVerificationEvidence(requestId, kind, files) {
  const fd = new FormData()
  fd.append('kind', kind)
  const list = Array.isArray(files) ? files : []
  list.forEach((f) => {
    if (f) fd.append('files', f)
  })
  return authFetchJson(`/api/volunteer/verification-requests/${requestId}/evidence-uploads`, {
    method: 'POST',
    body: fd,
  })
}

