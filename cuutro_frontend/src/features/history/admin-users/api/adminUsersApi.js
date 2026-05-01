import { authFetchJson } from '../../../auth/api/authHttp'

function qs(params) {
  const search = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') return
    search.set(key, String(value))
  })
  return search.toString()
}

export function fetchAdminUsers({ role, status, verify, q, page, size }) {
  const roleParam = role === 'ALL' ? '' : role
  const statusParam = status === 'ALL' ? '' : status
  const verifyParam = verify === 'ALL' ? '' : verify
  return authFetchJson(`/api/admin/users?${qs({ role: roleParam, status: statusParam, verify: verifyParam, q, page, size })}`)
}

export function fetchAdminUserDetail(userId) {
  return authFetchJson(`/api/admin/users/${userId}`)
}

export function createAdminUser(payload) {
  return authFetchJson('/api/admin/users', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
}

export function updateAdminUser(userId, payload) {
  return authFetchJson(`/api/admin/users/${userId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
}

export function updateAdminUserStatus(userId, payload) {
  return authFetchJson(`/api/admin/users/${userId}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
}

export function verifyAdminVolunteer(userId, payload) {
  return authFetchJson(`/api/admin/users/${userId}/verification`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
}
