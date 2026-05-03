import { authFetchJson } from '../../auth/api/authHttp'

export function fetchVolunteerScheduleEvents() {
  return authFetchJson('/api/volunteer/schedule/events')
}
