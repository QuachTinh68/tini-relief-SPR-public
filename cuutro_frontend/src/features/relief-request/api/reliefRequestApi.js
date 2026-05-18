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

/** Danh mục hạng mục chuẩn (bảng vat_pham) — tránh nhập trùng ten_tu_do */
export function searchReliefVatPham(q, kind = '', size = 20) {
  const search = new URLSearchParams()
  if (q != null) search.set('q', String(q))
  if (kind) search.set('kind', String(kind))
  search.set('size', String(size))
  return authFetchJson(`/api/relief-requests/vat-pham?${search.toString()}`)
}

