import { authFetchJson } from '../../../auth/api/authHttp'

export function fetchVolunteerProfileView() {
  return authFetchJson('/api/volunteer/me/profile-view')
}

export function updateVolunteerProfileView(payload) {
  return authFetchJson('/api/volunteer/me/profile-view', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
}
