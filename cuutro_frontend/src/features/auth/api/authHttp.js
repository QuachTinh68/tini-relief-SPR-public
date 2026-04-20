import { clearAuthSession, getAuthSession, setAuthSession } from './authStorage'
import { parseBackendErrorMessage } from '../../common/utils/apiError'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080'

let refreshPromise = null

function buildUrl(path) {
  if (/^https?:\/\//.test(path)) return path
  const base = API_BASE_URL.replace(/\/+$/, '')
  const normalized = path.startsWith('/') ? path : `/${path}`
  return `${base}${normalized}`
}

async function refreshAccessToken() {
  const session = getAuthSession()
  if (!session?.refreshToken) return null

  if (!refreshPromise) {
    refreshPromise = (async () => {
      const response = await fetch(buildUrl('/api/auth/refresh'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ refreshToken: session.refreshToken }),
      })

      if (!response.ok) {
        clearAuthSession()
        throw new Error(await parseBackendErrorMessage(response))
      }

      const refreshed = await response.json()
      const nextSession = {
        ...session,
        ...refreshed,
        user: refreshed.user ?? session.user,
      }
      setAuthSession(nextSession)
      return nextSession
    })().finally(() => {
      refreshPromise = null
    })
  }

  return refreshPromise
}

export async function authFetch(input, init = {}, options = {}) {
  const { skipAuth = false, retryOn401 = true } = options

  const url = typeof input === 'string' ? buildUrl(input) : input
  const session = getAuthSession()
  const token = skipAuth ? null : session?.refreshToken
  const authHeader = token ? { Authorization: `Bearer ${token}` } : {}
  const mergedHeaders = {
    ...(init.headers || {}),
    ...authHeader,
  }

  const response = await fetch(url, {
    ...init,
    headers: mergedHeaders,
  })

  if (response.status !== 401 || skipAuth || !retryOn401 || !session?.refreshToken) {
    return response
  }

  try {
    const refreshed = await refreshAccessToken()
    if (!refreshed?.refreshToken) return response
    const retryAuthHeader = { Authorization: `Bearer ${refreshed.refreshToken}` }
    const retryHeaders = {
      ...(init.headers || {}),
      ...retryAuthHeader,
    }

    return fetch(url, {
      ...init,
      headers: retryHeaders,
    })
  } catch {
    return response
  }
}

export async function authFetchJson(input, init = {}, options = {}) {
  let response

  try {
    response = await authFetch(input, init, options)
  } catch {
    throw new Error('Không thể kết nối đến máy chủ. Vui lòng kiểm tra mạng và thử lại.')
  }

  if (!response.ok) {
    throw new Error(await parseBackendErrorMessage(response))
  }

  const text = await response.text()
  if (text == null || String(text).trim() === '') {
    return null
  }
  try {
    return JSON.parse(text)
  } catch {
    throw new Error('Phản hồi từ máy chủ không hợp lệ.')
  }
}
