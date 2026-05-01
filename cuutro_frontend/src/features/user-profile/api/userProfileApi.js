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

export function changeMyPassword(payload) {
  return authFetchJson('/api/users/me/change-password', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
}
