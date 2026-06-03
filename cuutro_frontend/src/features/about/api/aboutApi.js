import { authFetchJson } from '../../auth/api/authHttp'
import { ABOUT_API_BASE_URL } from '../data/aboutContent'

export async function fetchAboutOverview() {
  return authFetchJson(`${ABOUT_API_BASE_URL}/api/public/about/overview`, undefined, {
    skipAuth: true,
  })
}
