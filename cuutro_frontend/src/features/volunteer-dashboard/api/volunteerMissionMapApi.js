import { authFetchJson } from '../../auth/api/authHttp'

export async function fetchVolunteerMissionMap() {
  return authFetchJson('/api/volunteer/mission-map', { method: 'GET' })
}
