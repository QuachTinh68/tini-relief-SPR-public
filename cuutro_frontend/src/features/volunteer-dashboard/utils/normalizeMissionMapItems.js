import { resolveApiMediaUrl } from '../../common/utils/resolveApiMediaUrl'

function finiteCoord(v) {
  const n = Number(v)
  return Number.isFinite(n) ? n : null
}

/**
 * Gộp chiến dịch được giao + yêu cầu xác minh thành một danh sách marker (khớp CampaignMapCanvas).
 */
export function normalizeMissionMapItems(raw) {
  if (!raw) return []
  const campaigns = (raw.campaigns || []).map((c) => {
    const lat = finiteCoord(c.lat)
    const lng = finiteCoord(c.lng)
    return {
      kind: 'campaign',
      id: `c:${c.campaignId}`,
      rawCampaignId: String(c.campaignId || ''),
      title: c.title || 'Chiến dịch',
      status: String(c.status || '').toUpperCase(),
      lat,
      lng,
      location: c.location || '',
      rawCode: c.code || '',
      categoryName: 'Chiến dịch được giao',
      categoryCodes: [],
      requested: 0,
      received: 0,
      donors: 0,
      imageUrl: resolveApiMediaUrl(c.imageUrl) || '',
    }
  })
  const requests = (raw.requests || []).map((r) => {
    const lat = finiteCoord(r.lat)
    const lng = finiteCoord(r.lng)
    return {
      kind: 'request',
      id: `r:${r.requestId}`,
      rawRequestId: String(r.requestId || ''),
      title: r.title || 'Yêu cầu cứu trợ',
      status: String(r.status || '').toUpperCase(),
      volunteerReportSubmittedAt: r.volunteerReportSubmittedAt || '',
      severity: String(r.severity || ''),
      lat,
      lng,
      location: r.addressText || '',
      rawCode: r.code || '',
      categoryName: 'Yêu cầu xác minh',
      categoryCodes: ['cuu_tro'],
      requested: 0,
      received: 0,
      donors: 0,
      imageUrl: resolveApiMediaUrl(r.imageUrl) || '',
    }
  })
  return [...campaigns, ...requests].filter((x) => x.lat != null && x.lng != null)
}

export function missionMapBoundsFilter(item, bounds) {
  if (!bounds) return true
  return item.lat >= bounds.south
    && item.lat <= bounds.north
    && item.lng >= bounds.west
    && item.lng <= bounds.east
}

export function summarizeMissionPins(list) {
  let campaigns = 0
  let requests = 0
  for (const it of list) {
    if (it.kind === 'campaign') campaigns += 1
    else if (it.kind === 'request') requests += 1
  }
  return {
    campaigns,
    requests,
    total: list.length,
  }
}
