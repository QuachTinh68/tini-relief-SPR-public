const AUTH_STORAGE_KEY = 'cuutro_auth'
const AUTH_CHANGED_EVENT = 'cuutro-auth-changed'

function parseJson(value) {
  if (!value) return null
  try {
    return JSON.parse(value)
  } catch {
    return null
  }
}

export function getAuthSession() {
  return parseJson(localStorage.getItem(AUTH_STORAGE_KEY))
}

export function setAuthSession(session) {
  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session))
  window.dispatchEvent(new CustomEvent(AUTH_CHANGED_EVENT, { detail: session }))
}

export function clearAuthSession() {
  localStorage.removeItem(AUTH_STORAGE_KEY)
  window.dispatchEvent(new CustomEvent(AUTH_CHANGED_EVENT, { detail: null }))
}

export function onAuthSessionChange(listener) {
  const handler = () => listener(getAuthSession())
  window.addEventListener('storage', handler)
  window.addEventListener(AUTH_CHANGED_EVENT, handler)
  return () => {
    window.removeEventListener('storage', handler)
    window.removeEventListener(AUTH_CHANGED_EVENT, handler)
  }
}
