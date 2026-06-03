import { authFetchJson } from '../../auth/api/authHttp'

function normalizeMapItem(raw) {
  const backendType = String(raw?.type || '').toLowerCase()
  const mappedType = backendType === 'yeu_cau'
    ? 'request'
    : backendType === 'chien_dich'
      ? 'campaign'
      : backendType
  const lat = Number(raw?.lat)
  const lng = Number(raw?.lng)
  return {
    id: String(raw?.id || ''),
    type: mappedType || 'campaign',
    title: raw?.title || 'Điểm điều phối',
    addressText: raw?.addressText || '',
    severity: raw?.severity || '',
    supportStatus: raw?.supportStatus || '',
    affectedPeople: Number(raw?.affectedPeople || 0),
    categoryCodes: Array.isArray(raw?.categoryCodes) ? raw.categoryCodes : [],
    lat: Number.isFinite(lat) ? lat : null,
    lng: Number.isFinite(lng) ? lng : null,
  }
}

export async function fetchAdminMapItems() {
  const rows = await authFetchJson('/api/admin/dashboard/map-items', { method: 'GET' })
  if (!Array.isArray(rows)) return []
  return rows.map(normalizeMapItem)
}

function normalizeQuarterPoint(raw) {
  return {
    quarter: String(raw?.quarter || '').toUpperCase(),
    value: Number(raw?.value || 0),
  }
}

function fillQuarterGaps(rows) {
  const normalized = Array.isArray(rows) ? rows.map(normalizeQuarterPoint) : []
  const byQuarter = new Map(normalized.map((row) => [row.quarter, Number.isFinite(row.value) ? row.value : 0]))
  return ['Q1', 'Q2', 'Q3', 'Q4'].map((quarter) => ({
    quarter,
    value: byQuarter.get(quarter) || 0,
  }))
}

function normalizeTimelinePoint(raw) {
  const donationCount = Number(raw?.donationCount || 0)
  const anonymousCount = Number(raw?.anonymousCount || 0)
  const publicCount = Number(raw?.publicCount || 0)
  const donationValue = Number(raw?.donationValue || 0)
  const periodKey = String(raw?.periodKey || raw?.month || '')
  const periodLabel = String(raw?.periodLabel || raw?.month || periodKey)
  return {
    periodKey,
    periodLabel,
    donationCount: Number.isFinite(donationCount) ? donationCount : 0,
    anonymousCount: Number.isFinite(anonymousCount) ? anonymousCount : 0,
    publicCount: Number.isFinite(publicCount) ? publicCount : 0,
    donationValue: Number.isFinite(donationValue) ? donationValue : 0,
  }
}

export async function fetchAdminDashboardOverview(granularity = 'month') {
  const safeGranularity = ['day', 'month', 'year'].includes(granularity) ? granularity : 'month'
  const data = await authFetchJson(`/api/admin/dashboard/overview?granularity=${safeGranularity}`, { method: 'GET' })
  return {
    ...data,
    timeline: Array.isArray(data?.timeline) ? data.timeline.map(normalizeTimelinePoint) : [],
    quarterCampaigns: fillQuarterGaps(data?.quarterCampaigns),
  }
}

