import { authFetchJson } from './authHttp'

async function postJson(path, body) {
  return authFetchJson(
    path,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    },
    { skipAuth: true, retryOn401: false },
  )
}

export function login(payload) {
  return postJson('/api/auth/login', payload)
}

export function register(payload) {
  return postJson('/api/auth/register', payload)
}

export function refreshToken(refreshTokenValue) {
  return postJson('/api/auth/refresh', {
    refreshToken: refreshTokenValue,
  })
}

export function forgotPassword(email) {
  return postJson('/api/auth/forgot-password', { email })
}

export function resetPassword(payload) {
  return postJson('/api/auth/reset-password', payload)
}
