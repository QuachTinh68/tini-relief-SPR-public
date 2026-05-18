const CURRENCY = new Intl.NumberFormat('vi-VN')

function toDate(value) {
  if (!value) return null
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? null : d
}

export function formatDateTime(value) {
  const d = toDate(value)
  return d ? d.toLocaleString('vi-VN') : '—'
}

export function formatMoney(value) {
  const n = Number(value || 0)
  return `${CURRENCY.format(Number.isFinite(n) ? n : 0)}đ`
}

/** Nhãn trạng thái USER — dùng chung cho bảng, filter, thẻ chiến dịch */
export function statusToBadge(statusKey) {
  switch (statusKey) {
    case 'delivered':
      return { label: 'Đã nhận', className: 'delivered' }
    case 'shipping':
      return { label: 'Đang gửi', className: 'shipping' }
    case 'approved':
      return { label: 'Đã duyệt', className: 'approved' }
    case 'registered':
      return { label: 'Chờ duyệt', className: 'registered' }
    case 'cancelled':
      return { label: 'Đã hủy', className: 'danger' }
    default:
      return { label: 'Đang xử lý', className: 'shipping' }
  }
}

export function buildStepperStage(statusKey) {
  if (statusKey === 'delivered') return 3
  if (statusKey === 'shipping') return 2
  if (statusKey === 'approved') return 1
  if (statusKey === 'registered') return 0
  return 0
}

/** Mã ủng hộ hiển thị — đồng bộ MyDonations / admin / volunteer */
export function formatDonationDisplayCode(donationId) {
  const id = String(donationId || '').trim()
  if (!id) return '—'
  return id.slice(0, 8).toUpperCase()
}

export function resolveDonationItemId(item) {
  if (!item) return null
  return item.donationItemId ?? item.donation_item_id ?? item.id ?? null
}

/** Người ủng hộ có thể hủy đăng ký khi dòng còn PENDING và phiếu chưa chốt. */
export function canCancelDonationRegistration(entry) {
  if (!entry || entry.type === 'money') return false
  const item = entry.rawItem
  const itemId = resolveDonationItemId(item)
  if (!itemId) return false

  const admin = String(item?.adminLineStatus ?? item?.admin_line_status ?? 'PENDING').toUpperCase()
  const qty = Number(item?.pledgedQty ?? item?.pledged_qty ?? 0)
  const donationStatus = String(entry.donationStatus || '').toUpperCase()

  if (admin !== 'PENDING' || qty <= 0) return false
  if (['REJECTED', 'CANCELLED', 'CONFIRMED'].includes(donationStatus)) return false
  return entry.status === 'registered'
}

/** Tiến độ hiển thị cho người ủng hộ — kết hợp trạng thái phiếu và admin_line_status / xác nhận gửi từng dòng */
function deriveItemLineStatus(donationStatus, item) {
  const dst = String(donationStatus || '').toUpperCase()
  const admin = String(item?.adminLineStatus ?? item?.admin_line_status ?? 'PENDING').toUpperCase()
  const donorConfirmed = Boolean(item?.donorShipConfirmedAt ?? item?.donor_ship_confirmed_at)

  if (dst === 'REJECTED' || dst === 'CANCELLED') return 'cancelled'
  if (admin === 'REJECTED') return 'cancelled'

  if (admin === 'CONFIRMED') return 'delivered'

  if (admin === 'APPROVED') {
    if (donorConfirmed) return 'shipping'
    if (dst === 'RECEIVED_PENDING_CONFIRM') return 'shipping'
    return 'approved'
  }

  if (dst === 'CONFIRMED' || dst === 'COMPLETED') return 'delivered'

  return 'registered'
}

function normalizeEntryFromDonation(donation) {
  const entries = []

  if (Number(donation.cashAmount || 0) > 0) {
    // Theo yêu cầu nghiệp vụ màn hình này: đóng góp tiền luôn hiển thị trạng thái đã nhận.
    entries.push({
      entryId: `${donation.donationId}-cash`,
      donationId: donation.donationId,
      campaignId: donation.campaignId,
      campaignName: donation.campaignName,
      campaignStatus: donation.campaignStatus,
      type: 'money',
      title: 'Đóng góp tiền mặt',
      subtype: 'Chuyển khoản',
      quantityText: formatMoney(donation.cashAmount),
      amountValue: Number(donation.cashAmount || 0),
      status: 'delivered',
      createdAt: donation.createdAt,
      donationStatus: donation.status,
      message: donation.message || '',
      rawItem: null,
    })
  }

  const items = Array.isArray(donation.items) ? donation.items : []
  for (const item of items) {
    const kind = String(item?.needKind || '').toUpperCase()
    if (kind === 'CASH') continue

    const type = kind === 'ASSET' ? 'asset' : 'item'
    const qty = Number(item?.pledgedQty || 0)
    const unit = item?.unit || ''
    const est = Number(item?.estimatedValue || 0)

    entries.push({
      entryId: resolveDonationItemId(item) || `${donation.donationId}-${kind}-${Math.random()}`,
      donationId: donation.donationId,
      campaignId: donation.campaignId,
      campaignName: donation.campaignName,
      campaignStatus: donation.campaignStatus,
      type,
      title: item?.needName || 'Hạng mục hỗ trợ',
      subtype: kind === 'ASSET' ? 'Phương tiện / tài sản' : 'Hiện vật',
      quantityText: qty > 0 ? `${qty} ${unit}`.trim() : (unit || '—'),
      amountValue: est,
      status: deriveItemLineStatus(donation.status, item),
      createdAt: donation.createdAt,
      donationStatus: donation.status,
      message: donation.message || '',
      rawItem: item,
    })
  }

  return entries
}

function applyTimeFilter(list, timeRange) {
  if (!timeRange || timeRange === 'all') return list
  const now = Date.now()
  let fromMs = 0
  if (timeRange === '7d') fromMs = now - 7 * 24 * 60 * 60 * 1000
  if (timeRange === '30d') fromMs = now - 30 * 24 * 60 * 60 * 1000
  if (timeRange === 'year') {
    const d = new Date()
    d.setMonth(0, 1)
    d.setHours(0, 0, 0, 0)
    fromMs = d.getTime()
  }
  if (timeRange === 'quarter') {
    const d = new Date()
    const q = Math.floor(d.getMonth() / 3)
    d.setMonth(q * 3, 1)
    d.setHours(0, 0, 0, 0)
    fromMs = d.getTime()
  }
  return list.filter((row) => {
    const dt = toDate(row.createdAt)
    return dt ? dt.getTime() >= fromMs : false
  })
}

function applySort(list, sortBy) {
  const next = [...list]
  if (sortBy === 'oldest') {
    return next.sort((a, b) => new Date(a.createdAt || 0) - new Date(b.createdAt || 0))
  }
  if (sortBy === 'highest') {
    return next.sort((a, b) => Number(b.amountValue || 0) - Number(a.amountValue || 0))
  }
  return next.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
}

const USER_STATUS_FILTER_ORDER = ['delivered', 'shipping', 'approved', 'registered', 'cancelled']

/** Trạng thái có trong dữ liệu — áp dụng mọi filter trừ `status` để combobox luôn hiện đủ lựa chọn */
export function buildMyDonationStatusFilterOptions(rawRows, filters) {
  const { entries } = buildMyDonationsViewModel(rawRows, { ...filters, status: 'all' })
  const statuses = new Set(
    (entries || [])
      .map((e) => String(e?.status || '').trim().toLowerCase())
      .filter(Boolean),
  )
  return [...statuses].sort(
    (a, b) => USER_STATUS_FILTER_ORDER.indexOf(a) - USER_STATUS_FILTER_ORDER.indexOf(b),
  )
}

export function buildMyDonationsViewModel(rawRows, filters) {
  const rows = Array.isArray(rawRows) ? rawRows : []
  const allEntries = rows.flatMap(normalizeEntryFromDonation)

  const byQuery = allEntries.filter((entry) => {
    const q = (filters.query || '').trim().toLowerCase()
    if (!q) return true
    const haystack = `${entry.campaignName || ''} ${entry.title || ''} ${entry.subtype || ''}`.toLowerCase()
    return haystack.includes(q)
  })

  const byType = byQuery.filter((entry) => {
    if (filters.tab === 'money') return entry.type === 'money'
    if (filters.tab === 'item') return entry.type === 'item'
    if (filters.tab === 'asset') return entry.type === 'asset'
    if (filters.tab === 'processing') return entry.status !== 'delivered'
    if (filters.tab === 'completed') return entry.status === 'delivered'
    return true
  })

  const normalizedFilterStatus = String(filters.status || '').toLowerCase()
  const dbFilterStatus = String(filters.status || '').toUpperCase()
  const byStatus = byType.filter((entry) => {
    if (filters.status === 'all') return true
    // Support both legacy normalized statuses and raw DB statuses.
    if (['registered', 'approved', 'shipping', 'delivered', 'cancelled'].includes(normalizedFilterStatus)) {
      return entry.status === normalizedFilterStatus
    }
    return String(entry.donationStatus || '').toUpperCase() === dbFilterStatus
  })
  const byTime = applyTimeFilter(byStatus, filters.timeRange)
  const filteredEntries = applySort(byTime, filters.sortBy)

  const campaignMap = new Map()
  for (const entry of filteredEntries) {
    const key = entry.campaignId || 'unknown'
    if (!campaignMap.has(key)) {
      campaignMap.set(key, {
        campaignId: entry.campaignId,
        campaignName: entry.campaignName || 'Chiến dịch',
        campaignStatus: entry.campaignStatus || 'UNKNOWN',
        entries: [],
        totalDonations: 0,
        totalValue: 0,
        cashValue: 0,
        itemValue: 0,
        assetValue: 0,
        processingCount: 0,
        firstAt: entry.createdAt,
        latestAt: entry.createdAt,
      })
    }
    const agg = campaignMap.get(key)
    agg.entries.push(entry)
    agg.totalDonations += 1
    agg.totalValue += Number(entry.amountValue || 0)
    if (entry.type === 'money') agg.cashValue += Number(entry.amountValue || 0)
    if (entry.type === 'item') agg.itemValue += Number(entry.amountValue || 0)
    if (entry.type === 'asset') agg.assetValue += Number(entry.amountValue || 0)
    if (entry.status !== 'delivered') agg.processingCount += 1

    const cAt = toDate(entry.createdAt)
    const firstAt = toDate(agg.firstAt)
    const latestAt = toDate(agg.latestAt)
    if (cAt && firstAt && cAt < firstAt) agg.firstAt = entry.createdAt
    if (cAt && latestAt && cAt > latestAt) agg.latestAt = entry.createdAt
  }

  const campaigns = [...campaignMap.values()].sort((a, b) => new Date(b.latestAt || 0) - new Date(a.latestAt || 0))

  const summary = {
    totalCampaigns: new Set(filteredEntries.map((e) => e.campaignId).filter(Boolean)).size,
    totalTurns: filteredEntries.length,
    totalValue: filteredEntries.reduce((acc, cur) => acc + Number(cur.amountValue || 0), 0),
    processingCount: filteredEntries.filter((e) => e.status !== 'delivered').length,
    completedCampaigns: campaigns.filter((c) => c.processingCount === 0).length,
  }

  return {
    summary,
    campaigns,
    entries: filteredEntries,
  }
}

