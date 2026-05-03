const ASSIGNED_STORE_KEY = 'tini_volunteer_assigned_campaign_donations_v2'

function persistCampaignSelection(campaignId) {
  try {
    const prev = JSON.parse(localStorage.getItem(ASSIGNED_STORE_KEY) || '{}')
    localStorage.setItem(
      ASSIGNED_STORE_KEY,
      JSON.stringify({ ...prev, selectedCampaign: campaignId, activeTab: prev.activeTab || 'ALL' }),
    )
  } catch {
    localStorage.setItem(ASSIGNED_STORE_KEY, JSON.stringify({ selectedCampaign: campaignId, activeTab: 'ALL' }))
  }
}

/** Returns pathname + search for react-router navigate() */
export function scheduleMissionHref(event, navigate) {
  const ui = String(event.uiType || '').toUpperCase()
  const ycid = event.yeuCauId
  const cid = event.campaignId

  if (ui === 'VERIFY' && ycid) {
    navigate(`/volunteer/verification/${ycid}`)
    return
  }
  if ((ui === 'CAMPAIGN' || ui === 'CAMPAIGN_MANAGE') && cid) {
    persistCampaignSelection(cid)
    navigate('/volunteer/dashboard?tab=assigned-campaigns')
    return
  }
  if (ui === 'REPORT') {
    navigate('/volunteer/dashboard?tab=map')
    return
  }
  if (ui === 'DELIVERY') {
    navigate('/volunteer/dashboard?tab=overview')
    return
  }
  if (ui === 'RECEIPT') {
    navigate('/volunteer/dashboard?tab=overview')
    return
  }
  navigate('/volunteer/dashboard?tab=overview')
}

export function scheduleDirectionsUrl(event) {
  const lat = event.lat
  const lng = event.lng
  if (lat != null && lng != null) {
    return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${lat},${lng}`)}`
  }
  const q = event.location || event.title || ''
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`
}
