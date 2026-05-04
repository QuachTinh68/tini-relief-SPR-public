import { authFetchJson } from '../../auth/api/authHttp'

export function fetchMyProfile() {
  return authFetchJson('/api/users/me')
}

export function updateMyProfile(payload) {
  return authFetchJson('/api/users/me', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
}

export function uploadMyAvatar(file) {
  const formData = new FormData()
  formData.append('file', file)
  return authFetchJson('/api/users/me/avatar', {
    method: 'POST',
    body: formData,
  })
}

/** POST /api/users/me/change-password — 204 No Content on success (VOLUNTEER / USER / ADMIN). */
export function changeMyPassword(payload) {
  const currentPassword = String(payload?.currentPassword ?? '').trim()
  const newPassword = String(payload?.newPassword ?? '').trim()
  return authFetchJson('/api/users/me/change-password', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ currentPassword, newPassword }),
  })
}
