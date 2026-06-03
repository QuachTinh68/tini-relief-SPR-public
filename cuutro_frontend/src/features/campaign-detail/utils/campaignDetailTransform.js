import { formatMoney } from './campaignDetailUtils'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080'

function resolveImageUrl(url) {
  const raw = (url || '').trim()
  if (!raw) return ''
  if (/^https?:\/\//i.test(raw)) return raw
  if (raw.startsWith('/')) return `${API_BASE_URL}${raw}`
  return `${API_BASE_URL}/${raw}`
}

function slugify(text) {
  return (text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9 ]/g, ' ')
    .trim()
    .replace(/\s+/g, ' ')
}

function formatQuantity(value, unit) {
  const quantity = Number(value || 0)
  if (!quantity) return `0 ${unit || ''}`.trim()

  const formatted = new Intl.NumberFormat('vi-VN', {
    maximumFractionDigits: quantity % 1 === 0 ? 0 : 3,
  }).format(quantity)

  return `${formatted} ${unit || ''}`.trim()
}

function getRemainingDaysLabel(fundraisingEndAt) {
  if (!fundraisingEndAt) return 'Chưa có hạn'

  const end = new Date(fundraisingEndAt)
  if (Number.isNaN(end.getTime())) return 'Chưa có hạn'

  const diffMs = end.getTime() - Date.now()
  const days = Math.ceil(diffMs / (1000 * 60 * 60 * 24))

  if (days < 0) return 'Đã kết thúc'
  if (days === 0) return 'Hôm nay'
  return `${days} ngày`
}

function isVehicleNeed(need) {
  if (need?.kind === 'ASSET') return true

  const normalized = slugify(`${need?.name || ''} ${need?.unit || ''}`.toLowerCase())
  return /(thuyen|ca no|cano|xe|tai|chuyen)/.test(normalized)
}

function buildNeedAction(need) {
  if (need.kind === 'CASH') {
    return [
      { label: 'Ủng hộ tiền mặt', mode: 'cash', preset: slugify(need.name), tone: 'soft' },
    ]
  }

  if (isVehicleNeed(need)) {
    return [
      { label: 'Đăng ký thuyền', mode: 'vehicle', preset: slugify(need.name), tone: 'soft' },
    ]
  }

  return [
    { label: 'Đóng góp hiện vật', mode: 'goods', preset: slugify(need.name), tone: 'soft' },
  ]
}

function needTargetVnd(need) {
  const kind = String(need?.kind || '').toUpperCase()
  const requiredAmount = Number(need?.requiredAmount || 0)
  const requiredQty = Number(need?.requiredQty || 0)
  const unitValue = Number(need?.estimatedUnitValue || 0)

  if (kind === 'CASH') {
    return requiredAmount
  }
  if (requiredAmount > 0) {
    return requiredAmount
  }
  if (requiredQty > 0 && unitValue > 0) {
    return requiredQty * unitValue
  }
  return 0
}

function needReceivedVnd(need) {
  const kind = String(need?.kind || '').toUpperCase()
  if (kind === 'CASH') {
    return Number(need?.receivedAmount || 0)
  }
  const receivedQty = Number(need?.receivedQty || 0)
  const unitValue = Number(need?.estimatedUnitValue || 0)
  if (receivedQty > 0 && unitValue > 0) {
    return receivedQty * unitValue
  }
  return Number(need?.receivedAmount || 0)
}

function sumNeedsVnd(needs, pick) {
  if (!Array.isArray(needs) || needs.length === 0) return 0
  return needs.reduce((sum, need) => sum + pick(need), 0)
}

function buildNeedRow(need) {
  const targetAmount = Number(need.requiredAmount || 0)
  const targetQty = Number(need.requiredQty || 0)
  const receivedAmount = Number(need.receivedAmount || 0)
  const receivedQty = Number(need.receivedQty || 0)
  const registeredQty = Number(need.registeredQty || 0)

  const isCash = need.kind === 'CASH'
  const percentBase = isCash ? targetAmount : targetQty
  const percentValue = isCash ? receivedAmount : receivedQty
  const percent = percentBase > 0 ? Math.min(100, Math.round((percentValue / percentBase) * 100)) : 0

  const remainingAmount = Math.max(targetAmount - receivedAmount, 0)
  // "Còn mở" = Tổng (target) - Thực nhận (received). Do not subtract registeredQty.
  const remainingQty = Math.max(targetQty - receivedQty, 0)
  const unit = need.unit || (need.kind === 'CASH' ? 'đ' : '')

  return {
    id: need.id,
    kind: need.kind,
    name: need.name,
    title: need.name,
    percent: `${percent}%`,
    width: `${percent}%`,
    total: isCash ? `Tổng: ${formatMoney(targetAmount)}` : `Tổng: ${formatQuantity(targetQty, unit)}`,
    actual: isCash ? `Đã tiếp nhận: ${formatMoney(receivedAmount)}` : `Thực nhận: ${formatQuantity(receivedQty, unit)}`,
    registered: !isCash && registeredQty > 0 ? `Đã đăng ký: ${formatQuantity(registeredQty, unit)}` : null,
    remaining: isCash ? `Còn thiếu: ${formatMoney(remainingAmount)}` : `Còn mở: ${formatQuantity(remainingQty, unit)}`,
    actions: buildNeedAction(need),
  }
}

function buildGoodsResource(need) {
  const unit = need.unit || 'đơn vị'
  const requiredQty = Number(need.requiredQty || 0)
  const receivedQty = Number(need.receivedQty || 0)
  const registeredQty = Number(need.registeredQty || 0)
  const remainingQty = Math.max(requiredQty - receivedQty, 0)

  return {
    needId: need.id,
    preset: slugify(need.name),
    label: need.name,
    unit,
    total: `Tổng ${formatQuantity(requiredQty, unit)}`,
    actual: `Thực nhận ${formatQuantity(receivedQty, unit)}`,
    registered: `Đăng ký ${formatQuantity(registeredQty, unit)}`,
    remaining: `Còn mở ${formatQuantity(remainingQty, unit)}`,
    qty: 0,
  }
}

function mapTimelineItems(items) {
  if (!Array.isArray(items) || items.length === 0) return []
  return items.map((item) => ({
    id: item.id,
    title: item.title || '',
    meta: item.meta || '',
  }))
}

function buildVehicleResource(need) {
  const unit = need.unit || 'chiếc'
  const requiredQty = Number(need.requiredQty || 0)
  const receivedQty = Number(need.receivedQty || 0)
  const registeredQty = Number(need.registeredQty || 0)
  const remainingQty = Math.max(requiredQty - receivedQty, 0)

  return {
    needId: need.id,
    preset: slugify(need.name),
    label: need.name,
    unit,
    total: `Tổng ${formatQuantity(requiredQty, unit)}`,
    actual: `Thực nhận ${formatQuantity(receivedQty, unit)}`,
    registered: `Đăng ký ${formatQuantity(registeredQty, unit)}`,
    remaining: `Còn mở ${formatQuantity(remainingQty, unit)}`,
    qty: 0,
  }
}

export function buildFallbackCampaignDetail() {
  return {
    statusCode: '',
    publicSlug: '',
    fundraisingEndAt: null,
    campaign: {
      title: '',
      subtitle: '',
      heroImage: '',
      stagingPointName: '',
      stagingVolunteerName: '',
      stagingVolunteerPhone: '',
      badges: [],
      metrics: [],
      progress: { percent: 0, value: '0đ / 0đ' },
      budgetItems: [],
    },
    needs: [],
    storyParagraphs: [],
    updates: [],
    donors: [],
    goodsResources: [],
    vehicleResources: [],
  }
}

export function mapCampaignDetailResponse(payload) {
  const needs = Array.isArray(payload.needs) ? payload.needs : []
  const requestedFromNeeds = sumNeedsVnd(needs, needTargetVnd)
  const receivedFromNeeds = sumNeedsVnd(needs, needReceivedVnd)
  const requested = requestedFromNeeds > 0 ? requestedFromNeeds : Number(payload.requested || 0)
  const received = requestedFromNeeds > 0 ? receivedFromNeeds : Number(payload.received || 0)
  const donorCount = Number(payload.donors || 0)

  const remainingDaysLabel = getRemainingDaysLabel(payload.fundraisingEndAt)
  const badgeList = []
  if ((payload.status || '').toUpperCase() === 'ACTIVE') {
    badgeList.push('Đang tiếp nhận')
  }
  badgeList.push(`${needs.length} hạng mục`)
  badgeList.push(`Thời gian còn lại: ${remainingDaysLabel}`)

  const campaign = {
    title: payload.title || 'Chiến dịch',
    subtitle: payload.story || '',
    heroImage: resolveImageUrl(payload.imageUrl),
    stagingPointName: payload.stagingPointName || '',
    stagingVolunteerName: payload.stagingVolunteerName || '',
    stagingVolunteerPhone: payload.stagingVolunteerPhone || '',
    badges: badgeList,
    metrics: [
      { label: 'Mục tiêu tổng', value: formatMoney(requested), icon: 'target' },
      { label: 'Đã tiếp nhận', value: formatMoney(received), icon: 'raised' },
      { label: 'Thời gian còn lại', value: remainingDaysLabel, icon: 'time' },
      { label: 'Lượt đóng góp', value: new Intl.NumberFormat('vi-VN').format(donorCount), icon: 'supporters' },
    ],
    progress: {
      percent: requested > 0 ? Number(((received / requested) * 100).toFixed(1)) : 0,
      value: `${formatMoney(received)} / ${formatMoney(requested)}`,
    },
    budgetItems: needs.map((need) => ({
      label: need.name,
      target: need.kind === 'CASH'
        ? formatMoney(need.requiredAmount)
        : formatQuantity(need.requiredQty, need.unit),
      received: need.kind === 'CASH'
        ? formatMoney(need.receivedAmount)
        : formatQuantity(need.receivedQty, need.unit),
    })),
  }

  return {
    statusCode: String(payload.status || '').toUpperCase(),
    publicSlug: payload.publicSlug || '',
    fundraisingEndAt: payload.fundraisingEndAt ?? null,
    campaign,
    needs: needs.map(buildNeedRow),
    storyParagraphs: payload.story ? [payload.story] : [],
    updates: mapTimelineItems(payload.updates),
    donors: mapTimelineItems(payload.recentDonors),
    goodsResources: needs
      .filter((need) => need.kind !== 'CASH' && !isVehicleNeed(need))
      .map(buildGoodsResource),
    vehicleResources: needs.filter(isVehicleNeed).map(buildVehicleResource),
  }
}

export function buildCampaignDetailEndpoint(campaignId) {
  return `${API_BASE_URL}/api/campaigns/${campaignId}`
}
