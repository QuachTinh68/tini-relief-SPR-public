export function formatViDateTime(iso) {
  if (!iso) return '—'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function publicCampaignUrl(campaignId, publicSlug) {
  const origin = typeof window !== 'undefined' ? window.location.origin : ''
  const path = (publicSlug || '').trim() ? `/campaigns/${encodeURIComponent(publicSlug.trim())}` : `/campaigns/${campaignId}`
  return `${origin}${path}`
}
