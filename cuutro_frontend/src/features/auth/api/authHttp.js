import { clearAuthSession, getAuthSession, setAuthSession } from './authStorage'
import { parseBackendErrorMessage } from '../../common/utils/apiError'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080'

let refreshPromise = null

function readSessionField(session, key) {
  if (!session) return null
  if (session[key] != null) return session[key]
  if (session.data && session.data[key] != null) return session.data[key]
  return null
}

function normalizeAuthPayload(payload) {
  if (!payload || typeof payload !== 'object') return payload
  if (payload.accessToken || payload.refreshToken) return payload
  if (payload.data && (payload.data.accessToken || payload.data.refreshToken)) {
    return {
      ...payload,
      ...payload.data,
      user: payload.data.user ?? payload.user,
    }
  }
  return payload
}

function getAccessToken(session) {
  return readSessionField(session, 'accessToken')
}

function getRefreshToken(session) {
  return readSessionField(session, 'refreshToken')
}

function buildUrl(path) {
  if (/^https?:\/\//.test(path)) return path
  const base = API_BASE_URL.replace(/\/+$/, '')
  const normalized = path.startsWith('/') ? path : `/${path}`
  return `${base}${normalized}`
}

async function refreshAccessToken() {
  const session = normalizeAuthPayload(getAuthSession())
  const refreshToken = getRefreshToken(session)
  if (!refreshToken) return null

  if (!refreshPromise) {
    refreshPromise = (async () => {
      const response = await fetch(buildUrl('/api/auth/refresh'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ refreshToken }),
      })

      if (!response.ok) {
        if (response.status === 401) clearAuthSession()
        throw new Error(await parseBackendErrorMessage(response))
      }

      const refreshed = normalizeAuthPayload(await response.json())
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
  let session = normalizeAuthPayload(getAuthSession())
  let token = skipAuth ? null : getAccessToken(session)
  if (!skipAuth && !token && getRefreshToken(session)) {
    try {
      session = await refreshAccessToken()
      token = getAccessToken(session)
    } catch {
      // Let the request continue without token so caller receives backend auth error.
    }
  }
  const authHeader = token ? { Authorization: `Bearer ${token}` } : {}
  const mergedHeaders = {
    ...(init.headers || {}),
    ...authHeader,
  }

  const response = await fetch(url, {
    ...init,
    headers: mergedHeaders,
  })

  // Some protected endpoints return 403 after the backend drops an invalid/expired bearer token.
  // Retry once with a refreshed token for both 401 and 403 so admin screens can recover seamlessly.
  if (![401, 403].includes(response.status) || skipAuth || !retryOn401 || !getRefreshToken(session)) {
    return response
  }

  try {
    const refreshed = await refreshAccessToken()
    const refreshedToken = getAccessToken(refreshed)
    if (!refreshedToken) return response
    const retryAuthHeader = { Authorization: `Bearer ${refreshedToken}` }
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
