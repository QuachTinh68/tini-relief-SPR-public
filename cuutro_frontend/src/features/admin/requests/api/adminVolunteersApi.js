import { authFetchJson } from '../../../auth/api/authHttp'

export async function fetchAdminVolunteers() {
  return authFetchJson('/api/admin/volunteers', { method: 'GET' })
}

export async function fetchAdminVolunteerUsersFallback() {
  return authFetchJson('/api/admin/users?role=VOLUNTEER&status=ALL&verify=ALL&page=0&size=200', {
    method: 'GET',
  })
}
