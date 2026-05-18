export const CAMPAIGN_PINS_STORAGE_KEY = 'admin_campaign_pins_v1'

function notifyCampaignPinsChanged() {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent('campaign-pins-changed'))
}

export function loadPinnedCampaignIds() {
  try {
    const raw = localStorage.getItem(CAMPAIGN_PINS_STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    if (!Array.isArray(parsed)) return []
    return parsed.map((id) => String(id || '').trim()).filter(Boolean)
  } catch {
    return []
  }
}

export function savePinnedCampaignIds(ids) {
  const unique = [...new Set(ids.map((id) => String(id || '').trim()).filter(Boolean))]
  localStorage.setItem(CAMPAIGN_PINS_STORAGE_KEY, JSON.stringify(unique))
  notifyCampaignPinsChanged()
}

export function togglePinnedCampaignId(campaignId, currentIds) {
  const id = String(campaignId || '').trim()
  if (!id) return currentIds
  const set = new Set(currentIds)
  if (set.has(id)) set.delete(id)
  else set.add(id)
  const next = [...set]
  savePinnedCampaignIds(next)
  return next
}

export function sortCampaignRowsWithPins(rows, pinnedIds) {
  const pinned = new Set(pinnedIds)
  return [...rows].sort((a, b) => {
    const aPin = pinned.has(a.id) ? 1 : 0
    const bPin = pinned.has(b.id) ? 1 : 0
    if (aPin !== bPin) return bPin - aPin
    return 0
  })
}
