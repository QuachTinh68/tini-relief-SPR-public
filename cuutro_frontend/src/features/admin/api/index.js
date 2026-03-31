const base = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080'

/** Prefix REST admin — dùng khi backend có namespace /api/admin */
export const adminApiUrl = (path) => `${base.replace(/\/$/, '')}${path.startsWith('/') ? path : `/${path}`}`
