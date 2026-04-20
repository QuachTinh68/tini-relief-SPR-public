import { authFetchJson } from '../../../auth/api/authHttp'

export async function fetchAdminVolunteers() {
  return authFetchJson('/api/admin/volunteers', { method: 'GET' })
}
