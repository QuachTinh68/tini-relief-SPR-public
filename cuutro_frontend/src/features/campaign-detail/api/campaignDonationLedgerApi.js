import { authFetchJson } from '../../auth/api/authHttp'
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080'

export function fetchCampaignDonationLedger(campaignId, params = {}) {
  const search = new URLSearchParams()
  if (params.q) search.set('q', params.q)
  if (params.kind) search.set('kind', params.kind)
  if (params.needId) search.set('needId', params.needId)
  const qs = search.toString()
  return authFetchJson(`/api/campaigns/${campaignId}/donations${qs ? `?${qs}` : ''}`, { method: 'GET' }, { skipAuth: true })
}

export function createCampaignDonationLedgerEventSource(campaignId, params = {}, { onData, onError } = {}) {
  const search = new URLSearchParams()
  if (params.q) search.set('q', params.q)
  if (params.kind) search.set('kind', params.kind)
  if (params.needId) search.set('needId', params.needId)
  search.set('_ts', String(Date.now()))

  const base = API_BASE_URL.replace(/\/+$/, '')
  const url = `${base}/api/campaigns/${campaignId}/donations/stream?${search.toString()}`
  const source = new EventSource(url)

  const handleLedgerPayload = (event) => {
    if (!event?.data) return
    try {
      const rows = JSON.parse(event.data)
      if (typeof onData === 'function') onData(Array.isArray(rows) ? rows : [])
    } catch {
      // ignore malformed chunks
    }
  }

  // Backend emits named events ("ledger", "heartbeat"), so listen to "ledger" explicitly.
  source.addEventListener('ledger', handleLedgerPayload)

  // Fallback in case server/proxy emits unnamed message events.
  source.onmessage = handleLedgerPayload

  source.onerror = (event) => {
    if (typeof onError === 'function') onError(event)
  }

  return source
}

