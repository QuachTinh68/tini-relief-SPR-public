import {
  API_BASE_URL,
  STATUS_LABELS,
} from '../data/campaignListData'

function normalizeSearchText(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export function matchesCampaignRelativeSearch(campaign, rawQuery) {
  const normalizedQuery = normalizeSearchText(rawQuery)
  if (!normalizedQuery) return true

  const haystack = normalizeSearchText([
    campaign?.title,
    campaign?.story,
    campaign?.location,
    campaign?.category,
    campaign?.urgency,
    campaign?.status,
  ].join(' '))
  if (!haystack) return false

  const compactHaystack = haystack.replace(/\s+/g, '')
  const tokens = normalizedQuery.split(' ').filter(Boolean)
  return tokens.every((token) => haystack.includes(token) || compactHaystack.includes(token))
}

export function formatDate(value, fallbackDate) {
  if (!value) return fallbackDate

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return fallbackDate

  return date.toLocaleDateString('vi-VN')
}

export function formatCurrency(value) {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(Number(value || 0))
}

export function getProgress(received, requested) {
  if (!requested || requested <= 0) return 0
  const pct = Math.min(100, (Number(received) / Number(requested)) * 100)
  return Math.round(pct * 10) / 10
}

export function formatProgressPercent(received, requested) {
  const value = getProgress(received, requested)
  return String(value).replace('.', ',')
}

/** Nhãn tháng cho meta thẻ chiến dịch, ví dụ "02/2026". */
export function formatCampaignMonthLabel(value) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  const month = String(date.getMonth() + 1).padStart(2, '0')
  return `Tháng ${month}/${date.getFullYear()}`
}

export function getRemainingDaysLabel(fundraisingEndAt) {
  if (!fundraisingEndAt) return 'Chưa có hạn'

  const end = new Date(fundraisingEndAt)
  if (Number.isNaN(end.getTime())) return 'Chưa có hạn'

  const diffMs = end.getTime() - Date.now()
  const days = Math.ceil(diffMs / (1000 * 60 * 60 * 24))

  if (days < 0) return 'Đã kết thúc'
  if (days === 0) return 'Hết hạn hôm nay'
  return `Còn ${days} ngày`
}

export function formatLocationTitleCase(value) {
  const raw = String(value || '').trim()
  if (!raw) return ''

  const ACRONYMS = new Set(['tp', 'tt', 'hcm', 'hn', 'vn', 'việt', 'nam'])

  return raw
    .toLowerCase()
    .split(/(\s+|,|\.)/)
    .map((token) => {
      if (!token) return token
      if (/^\s+$/.test(token)) return token
      if (token === ',' || token === '.') return token

      const compact = token.replace(/[^\p{L}\p{N}]+/gu, '')
      if (!compact) return token
      if (/\d/.test(compact)) return token

      const base = compact.toLowerCase()
      if (ACRONYMS.has(base)) {
        if (base === 'việt') return 'Việt'
        if (base === 'nam') return 'Nam'
        return base.toUpperCase()
      }

      return token.replace(/^\p{L}/u, (ch) => ch.toUpperCase())
    })
    .join('')
}

export function mapCampaigns(rows) {
  function resolveImageUrl(value) {
    const raw = String(value || '').trim()
    if (!raw) return ''
    if (/^https?:\/\//i.test(raw)) return raw
    if (raw.startsWith('/')) return `${API_BASE_URL}${raw}`
    return `${API_BASE_URL}/${raw}`
  }

  return rows.map((item, index) => {
    const supportStatus = String(item.supportStatus || '').toUpperCase()
    const isSos = Boolean(item.isSos)
    let urgency = ''
    if (isSos || supportStatus === 'UNASSIGNED') urgency = 'Rất cao'
    else if (supportStatus === 'TEAM_EN_ROUTE' || supportStatus === 'PARTIAL') urgency = 'Cao'
    else if (supportStatus === 'SUFFICIENT') urgency = 'Trung bình'
    else if (supportStatus === 'COMPLETED') urgency = 'Thấp'

    const rawStatus = String(item.status || '').toUpperCase()
    const status = STATUS_LABELS[rawStatus] || item.status || 'Không xác định'
    return {
      id: item.id ?? `campaign-${index}`,
      title: item.title || 'Chiến dịch cứu trợ',
      story: item.story || 'Chiến dịch đang cập nhật mô tả từ hệ thống.',
      status,
      statusCode: rawStatus,
      requested: Number(item.requested ?? 0),
      received: Number(item.received ?? 0),
      cashOnly: item.cashOnly === undefined ? true : Boolean(item.cashOnly),
      donors: Number(item.donors ?? 0),
      verifiedAt: formatDate(item.verifiedAt || item.createdAt, '—'),
      fundraisingStartAt: item.fundraisingStartAt ?? null,
      fundraisingEndAt: item.fundraisingEndAt ?? null,
      createdAt: item.createdAt ?? null,
      location: item.location || 'Chưa cập nhật địa điểm',
      category: item.categoryName || 'Chưa phân loại',
      urgency,
      image: resolveImageUrl(item.imageUrl),
    }
  })
}
