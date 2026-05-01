import { authFetchJson } from '../../../auth/api/authHttp'

export function fetchMyReliefHistory() {
  return authFetchJson('/api/relief-requests/my')
}
