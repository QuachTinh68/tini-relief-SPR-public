import { useEffect, useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { STATUS_META } from '../data/assignedCampaignsSeed'
import {
  fetchCampaignOverviewDetail,
  confirmVolunteerDonation,
  closeVolunteerCampaign,
  fetchVolunteerAssignedCampaigns,
  fetchVolunteerDonationCash,
  fetchVolunteerDonationDetail,
  fetchVolunteerDonationProcess,
  patchVolunteerDonationItemLineStatus,
  updateVolunteerDonationItemQty,
  updateVolunteerDonationStatus,
} from '../api/volunteerAssignedCampaignsApi'
import { queryKeys } from '../../common/queryKeys'

const TABS = [
  ['ALL', 'Tất cả'],
  ['PENDING', 'Chờ xử lý'],
  ['IN_TRANSIT', 'Đang gửi'],
  ['RECEIVED_PENDING', 'Chờ xác nhận'],
  ['DONE', 'Đã xác nhận'],
  ['CANCELLED', 'Hủy/Từ chối'],
]

const STORE_KEY = 'tini_volunteer_assigned_campaign_donations_v2'
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const money = (value) => `${new Intl.NumberFormat('vi-VN').format(value || 0)}đ`
const fmt = (iso) => {
  if (!iso) return '—'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return String(iso)
  return date.toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' })
}
const isCashDonation = (donation) => donation.items.some((item) => item.kind === 'CASH')
const tabOf = (status) => STATUS_META[status]?.tab || 'PENDING'
const seed = { selectedCampaign: 'ALL', activeTab: 'ALL' }
const nowDateText = () => new Date().toLocaleDateString('vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' })
const mapKindToUi = (kind) => {
  const normalized = String(kind || '').toUpperCase()
  if (normalized === 'ITEM' || normalized === 'ASSET' || normalized === 'SERVICE' || normalized === 'CASH') return normalized
  return 'ITEM'
}
const mapStatusToUi = (status) => {
  const normalized = String(status || '').toUpperCase()
  if (normalized === 'PAID_PENDING_CONFIRM') return 'CASH_PENDING'
  if (normalized === 'VERIFIED') return 'CASH_VERIFIED'
  return normalized || 'PLEDGED'
}
const normalizeText = (value, fallback = '') => {
  const text = String(value || '').trim()
  return text || fallback
}
const isValidCampaignId = (value) => UUID_PATTERN.test(String(value || '').trim())
const normalizeCampaignCode = (code, campaignId) => {
  const raw = normalizeText(code)
  if (!raw) return String(campaignId).slice(0, 8).toUpperCase()
  if (raw.includes('-') && raw.length > 24) return String(campaignId).slice(0, 8).toUpperCase()
  return raw
}
const toNumber = (value) => Number(value || 0)

/** Mã hiển thị — đồng bộ với MyDonationsPage / CampaignDonationCard */
const formatDonationDisplayCode = (donationId) => {
  const id = String(donationId || '').trim()
  if (!id) return '—'
  return id.slice(0, 8).toUpperCase()
}

const normalizeState = (raw) => {
  if (!raw || typeof raw !== 'object') return seed
  return {
    selectedCampaign: raw.selectedCampaign || 'ALL',
    activeTab: raw.activeTab || 'ALL',
  }
}

const loadState = () => {
  try {
    return normalizeState(JSON.parse(localStorage.getItem(STORE_KEY)))
  } catch {
    return seed
  }
}

export function useVolunteerAssignedCampaignsPage() {
  const queryClient = useQueryClient()
  const [persist, setPersist] = useState(loadState)
  const [campaignId, setCampaignIdRaw] = useState(persist.selectedCampaign || 'ALL')
  const [campaignSearch, setCampaignSearch] = useState('')
  const [tab, setTabRaw] = useState(persist.activeTab || 'ALL')
  const [typeFilter, setTypeFilter] = useState('ALL')
  const [keyword, setKeyword] = useState('')
  const [detailId, setDetailId] = useState(null)
  const [createMode, setCreateMode] = useState(false)

  const saveState = (nextCampaign, nextTab) => {
    const next = { selectedCampaign: nextCampaign ?? campaignId, activeTab: nextTab ?? tab }
    setPersist(next)
    localStorage.setItem(STORE_KEY, JSON.stringify(next))
  }

  const setCampaignId = (nextCampaignId) => {
    setCampaignIdRaw(nextCampaignId)
    saveState(nextCampaignId, undefined, undefined)
  }
  const setTab = (nextTab) => {
    setTabRaw(nextTab)
    saveState(undefined, nextTab)
  }

  const processQuery = useQuery({
    queryKey: ['volunteer-donations-process'],
    queryFn: () => fetchVolunteerDonationProcess({
      tab: 'all',
      page: 0,
      size: 200,
    }),
    retry: false,
  })

  const assignedCampaignsQuery = useQuery({
    queryKey: ['volunteer-assigned-campaigns'],
    queryFn: fetchVolunteerAssignedCampaigns,
    retry: false,
  })

  const cashQuery = useQuery({
    queryKey: ['volunteer-donations-cash', keyword],
    queryFn: () => fetchVolunteerDonationCash({ q: keyword.trim(), page: 0, size: 200 }),
    retry: false,
  })

  const detailQuery = useQuery({
    queryKey: ['volunteer-donation-detail', detailId],
    queryFn: () => fetchVolunteerDonationDetail(detailId),
    enabled: Boolean(detailId),
    retry: false,
  })

  const campaignOverviewQuery = useQuery({
    queryKey: ['campaign-overview-detail', campaignId],
    enabled: Boolean(campaignId && campaignId !== 'ALL'),
    queryFn: () => fetchCampaignOverviewDetail(campaignId),
    retry: false,
  })

  const statusMutation = useMutation({
    mutationFn: ({ donationId, statusCode }) => updateVolunteerDonationStatus(donationId, statusCode),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['volunteer-donations-process'] })
      queryClient.invalidateQueries({ queryKey: ['volunteer-donations-cash'] })
      if (detailId) queryClient.invalidateQueries({ queryKey: ['volunteer-donation-detail', detailId] })
    },
  })

  const confirmMutation = useMutation({
    mutationFn: (donationId) => confirmVolunteerDonation(donationId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['volunteer-donations-process'] })
      queryClient.invalidateQueries({ queryKey: ['volunteer-donations-cash'] })
      if (detailId) queryClient.invalidateQueries({ queryKey: ['volunteer-donation-detail', detailId] })
    },
  })

  const qtyMutation = useMutation({
    mutationFn: ({ donationId, itemId, pledgedQty }) => updateVolunteerDonationItemQty(donationId, itemId, pledgedQty),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['volunteer-donations-process'] })
      queryClient.invalidateQueries({ queryKey: ['volunteer-donations-cash'] })
      if (detailId) queryClient.invalidateQueries({ queryKey: ['volunteer-donation-detail', detailId] })
    },
  })

  const lineStatusMutation = useMutation({
    mutationFn: ({ donationId, itemId, statusCode }) =>
      patchVolunteerDonationItemLineStatus(donationId, itemId, statusCode),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['volunteer-donations-process'] })
      queryClient.invalidateQueries({ queryKey: ['volunteer-donations-cash'] })
      if (detailId) queryClient.invalidateQueries({ queryKey: ['volunteer-donation-detail', detailId] })
    },
  })

  const approveAllItemsMutation = useMutation({
    mutationFn: async (donationId) => {
      const id = String(donationId || '').trim()
      if (!id) throw new Error('Invalid donation id')
      const detail = await fetchVolunteerDonationDetail(id)
      const items = Array.isArray(detail?.items) ? detail.items : []
      for (const item of items) {
        const itemId = String(item?.id || item?.itemId || '').trim()
        if (!itemId) continue
        await patchVolunteerDonationItemLineStatus(id, itemId, 'APPROVED')
      }
      await updateVolunteerDonationStatus(id, 'SCHEDULED')
      return true
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['volunteer-donations-process'] })
      queryClient.invalidateQueries({ queryKey: ['volunteer-donations-cash'] })
      if (detailId) queryClient.invalidateQueries({ queryKey: ['volunteer-donation-detail', detailId] })
    },
  })

  const confirmAllItemsMutation = useMutation({
    mutationFn: async (donationId) => {
      const id = String(donationId || '').trim()
      if (!id) throw new Error('Invalid donation id')
      const detail = await fetchVolunteerDonationDetail(id)
      const items = Array.isArray(detail?.items) ? detail.items : []
      for (const item of items) {
        const itemId = String(item?.id || item?.itemId || '').trim()
        if (!itemId) continue
        await patchVolunteerDonationItemLineStatus(id, itemId, 'CONFIRMED')
      }
      await confirmVolunteerDonation(id)
      return true
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['volunteer-donations-process'] })
      queryClient.invalidateQueries({ queryKey: ['volunteer-donations-cash'] })
      if (detailId) queryClient.invalidateQueries({ queryKey: ['volunteer-donation-detail', detailId] })
    },
  })

  const closeCampaignMutation = useMutation({
    mutationFn: (id) => closeVolunteerCampaign(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['volunteer-assigned-campaigns'] })
      queryClient.invalidateQueries({ queryKey: queryKeys.volunteer.closeoutAssignedCampaigns() })
      queryClient.invalidateQueries({ queryKey: ['campaign-overview-detail'] })
      queryClient.invalidateQueries({ queryKey: ['volunteer-donations-process'] })
      queryClient.invalidateQueries({ queryKey: ['volunteer-donations-cash'] })
      setCampaignIdRaw('ALL')
      saveState('ALL', undefined, undefined)
    },
  })

  const campaignPointById = useMemo(() => {
    const rows = Array.isArray(assignedCampaignsQuery.data) ? assignedCampaignsQuery.data : []
    const map = new Map()
    rows.forEach((c) => {
      const id = c?.campaignId ? String(c.campaignId) : ''
      if (!id) return
      map.set(id, normalizeText(c?.point, 'Điểm tập kết'))
    })
    return map
  }, [assignedCampaignsQuery.data])

  const processDonations = useMemo(() => {
    const rows = Array.isArray(processQuery.data?.items) ? processQuery.data.items : []
    return rows.map((ticket) => ({
      id: String(ticket.donationId),
      code: formatDonationDisplayCode(ticket.donationId),
      donor: ticket.donorName || 'Người ủng hộ',
      phone: '',
      campaignId: isValidCampaignId(ticket.campaignId) ? String(ticket.campaignId) : '',
      campaignName: normalizeText(ticket.campaignName, 'Chiến dịch'),
      point: campaignPointById.get(String(ticket.campaignId || '')) || 'Điểm tập kết',
      status: mapStatusToUi(ticket.statusCode),
      createdAt: ticket.createdAt,
      scheduledAt: '',
      assignedRole: 'volunteer',
      donorNote: ticket.note || '',
      items: Array.isArray(ticket.items) ? ticket.items.map((item) => ({
        id: String(item.itemId),
        kind: mapKindToUi(item.kindCode),
        name: item.itemName || 'Hạng mục',
        unit: item.unit || '',
        pledged: Number(item.pledgedQty || 0),
        received: 0,
        accepted: Number(item.pledgedQty || 0),
      })) : [],
    }))
  }, [processQuery.data, campaignPointById])

  const cashDonations = useMemo(() => {
    const rows = Array.isArray(cashQuery.data?.items) ? cashQuery.data.items : []
    return rows.map((row) => ({
      id: String(row.donationId),
      code: formatDonationDisplayCode(row.donationId),
      donor: row.donorName || 'Người ủng hộ',
      phone: '',
      campaignId: isValidCampaignId(row.campaignId) ? String(row.campaignId) : '',
      campaignName: normalizeText(row.campaignName, 'Chiến dịch'),
      point: 'Chuyển khoản',
      status: mapStatusToUi(row.paymentStatusCode === 'VERIFIED' ? 'CASH_VERIFIED' : row.paymentStatusCode === 'PENDING' ? 'CASH_PENDING' : 'REJECTED'),
      createdAt: row.paidAt || '',
      scheduledAt: row.paidAt || '',
      assignedRole: 'readonly',
      donorNote: '',
      cash: { amount: Number(row.amount || 0), bankRef: '', bank: 'Bank transfer', paidAt: row.paidAt || '' },
      items: [{ id: `cash-${row.donationId}`, kind: 'CASH', name: 'Đóng góp tiền mặt', unit: 'VNĐ', pledged: Number(row.amount || 0), received: Number(row.amount || 0), accepted: Number(row.amount || 0) }],
    }))
  }, [cashQuery.data])

  const donations = useMemo(() => {
    const merged = new Map()
    for (const donation of [...processDonations, ...cashDonations]) {
      merged.set(donation.id, donation)
    }
    return Array.from(merged.values())
  }, [processDonations, cashDonations])

  const campaignBase = useMemo(() => {
    const assigned = Array.isArray(assignedCampaignsQuery.data) ? assignedCampaignsQuery.data : []
    const fromAssigned = assigned.map((campaign) => ({
      id: String(campaign.campaignId),
      code: normalizeCampaignCode(campaign.code, campaign.campaignId),
      name: normalizeText(campaign.name, 'Chiến dịch'),
      point: normalizeText(campaign.point, 'Điểm tập kết'),
      progress: 0,
      start: campaign.fundraisingStartAt || '',
      end: campaign.fundraisingEndAt || '',
    }))
    const map = new Map()
    for (const item of fromAssigned) {
      map.set(item.id, item)
    }
    for (const donation of donations) {
      if (isValidCampaignId(donation.campaignId) && !map.has(donation.campaignId)) {
        map.set(donation.campaignId, {
          id: donation.campaignId,
          code: donation.campaignId.slice(0, 8).toUpperCase(),
          name: normalizeText(donation.campaignName, 'Chiến dịch'),
          point: 'Điểm tập kết',
          progress: 0,
        })
      }
    }
    return [{ id: 'ALL', code: 'ALL', name: 'Tất cả chiến dịch được giao', point: 'Nhiều điểm tập kết', progress: 0 }, ...Array.from(map.values())]
  }, [assignedCampaignsQuery.data, donations])

  const campaignOptions = useMemo(() => {
    const q = campaignSearch.trim().toLowerCase()
    return campaignBase.filter((campaign) => campaign.id === 'ALL' || !q || `${campaign.code} ${campaign.name} ${campaign.point}`.toLowerCase().includes(q))
  }, [campaignBase, campaignSearch])

  useEffect(() => {
    if (!assignedCampaignsQuery.isSuccess) return
    if (!campaignOptions.some((item) => item.id === campaignId)) {
      setCampaignIdRaw('ALL')
    }
  }, [campaignId, campaignOptions, assignedCampaignsQuery.isSuccess])

  const campaignRows = useMemo(
    () => donations.filter((donation) => campaignId === 'ALL' || donation.campaignId === campaignId),
    [donations, campaignId],
  )

  const listRows = useMemo(() => {
    const q = keyword.trim().toLowerCase()
    return campaignRows.filter((donation) => {
      if (isCashDonation(donation)) return false
      if (tab !== 'ALL' && tabOf(donation.status) !== tab) return false
      if (typeFilter !== 'ALL' && !donation.items.some((item) => item.kind === typeFilter)) return false
      if (!q) return true
      return `${donation.id} ${donation.code || ''} ${donation.donor} ${donation.campaignName} ${donation.donorNote || ''}`.toLowerCase().includes(q)
    })
  }, [campaignRows, keyword, tab, typeFilter])

  const cashRows = useMemo(() => campaignRows.filter(isCashDonation), [campaignRows])
  const computedNeeds = useMemo(() => {
    if (campaignId === 'ALL') return []
    const map = new Map()
    for (const donation of campaignRows) {
      for (const item of donation.items || []) {
        if (item.kind === 'CASH') continue
        const key = `${item.name || 'Hạng mục'}::${item.unit || ''}`
        const current = map.get(key) || {
          name: item.name || 'Hạng mục',
          unit: item.unit || '',
          target: 0,
          received: 0,
        }
        current.target += Number(item.pledged || 0)
        current.received += Number(item.received || 0)
        map.set(key, current)
      }
    }
    return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name, 'vi'))
  }, [campaignId, campaignRows])

  const detail = useMemo(() => {
    if (!detailId) return null
    const base = donations.find((donation) => donation.id === detailId)
    const detailPayload = detailQuery.data
    if (!detailPayload) return base || null
    const mappedItems = Array.isArray(detailPayload.items) ? detailPayload.items.map((item) => ({
      id: String(item.itemId),
      itemId: String(item.itemId),
      kind: mapKindToUi(item.kindCode),
      kindCode: item.kindCode,
      name: item.itemName || 'Hạng mục',
      itemName: item.itemName || 'Hạng mục',
      unit: item.unit || '',
      pledged: Number(item.pledgedQty || 0),
      pledgedQty: Number(item.pledgedQty || 0),
      received: Number(item.receivedQty || 0),
      receivedQty: Number(item.receivedQty || 0),
      missingQty: Number(item.missingQty ?? Math.max(0, Number(item.pledgedQty || 0) - Number(item.receivedQty || 0))),
      registeredQty: Number(item.registeredQty ?? item.pledgedQty ?? 0),
      requiredQty: Number(item.requiredQty || 0),
      progressPercent: item.progressPercent,
      accepted: Number(item.pledgedQty || 0),
      adminLineStatus: item.adminLineStatus,
      donorShipConfirmedAt: item.donorShipConfirmedAt,
    })) : []
    return {
      ...(base || {}),
      id: String(detailPayload.donationId || detailId),
      donor: detailPayload.donorName || base?.donor || 'Người ủng hộ',
      phone: detailPayload.donorPhone || '',
      campaignName: detailPayload.campaignName || base?.campaignName || 'Chiến dịch',
      point: base?.point || 'Điểm tập kết',
      status: mapStatusToUi(detailPayload.statusCode || base?.status),
      statusCode: String(detailPayload.statusCode || base?.status || '').toUpperCase(),
      createdAt: detailPayload.createdAt || base?.createdAt || '',
      donorNote: detailPayload.message || base?.donorNote || '',
      items: mappedItems,
    }
  }, [detailId, donations, detailQuery.data])

  const campaignDetail = useMemo(() => {
    const active = campaignOptions.find((campaign) => campaign.id === campaignId) || campaignOptions[0]
    if (campaignId === 'ALL') {
      return { ...active, needs: [], progress: 0, status: '' }
    }

    const overview = campaignOverviewQuery.data
    if (!overview) {
      return { ...active, needs: computedNeeds, progress: 0, status: String(active.status || '').toUpperCase() }
    }

    const apiNeeds = Array.isArray(overview.needs) ? overview.needs.map((need) => ({
      name: need.name || 'Hạng mục',
      unit: need.unit || (String(need.kind || '').toUpperCase() === 'CASH' ? 'đ' : ''),
      target: String(need.kind || '').toUpperCase() === 'CASH'
        ? Math.max(0, Math.round(toNumber(need.requiredAmount)))
        : Math.max(0, Math.round(toNumber(need.requiredQty))),
      received: String(need.kind || '').toUpperCase() === 'CASH'
        ? Math.max(0, Math.round(toNumber(need.receivedAmount)))
        : Math.max(0, Math.round(toNumber(need.receivedQty))),
    })) : []

    const requested = Math.max(0, toNumber(overview.requested))
    const received = Math.max(0, toNumber(overview.received))
    const progress = requested > 0 ? Math.min(100, Math.round((received / requested) * 100)) : 0

    return {
      ...active,
      name: overview.title || active.name,
      description: overview.story || '',
      end: overview.fundraisingEndAt || active.end || '',
      needs: apiNeeds.length ? apiNeeds : computedNeeds,
      progress,
      status: String(overview.status || active.status || '').toUpperCase(),
      requestedTotal: requested,
      receivedTotal: received,
    }
  }, [campaignId, campaignOptions, campaignOverviewQuery.data, computedNeeds])

  const tabCounts = useMemo(() => {
    const nonCash = campaignRows.filter((donation) => {
      if (isCashDonation(donation)) return false
      if (typeFilter !== 'ALL' && !donation.items.some((item) => item.kind === typeFilter)) return false
      return true
    })
    return Object.fromEntries(TABS.map(([key]) => [
      key,
      key === 'ALL' ? nonCash.length : nonCash.filter((row) => tabOf(row.status) === key).length,
    ]))
  }, [campaignRows, typeFilter])

  return {
    TABS,
    money,
    fmt,
    STATUS_META,
    campaignId,
    setCampaignId,
    campaignSearch,
    setCampaignSearch,
    campaignOptions,
    campaignRows,
    listRows,
    cashRows,
    tab,
    setTab,
    tabCounts,
    typeFilter,
    setTypeFilter,
    keyword,
    setKeyword,
    detail,
    setDetailId,
    createMode,
    setCreateMode,
    campaignDetail,
    todayText: nowDateText(),
    saveQty: (itemId, pledgedQty) => {
      if (!detailId) return
      qtyMutation.mutate({ donationId: detailId, itemId, pledgedQty: Number(pledgedQty || 0) })
    },
    isSavingQty: qtyMutation.isPending,
    isUpdatingLine: lineStatusMutation.isPending || approveAllItemsMutation.isPending,
    approveItem: (itemId) => {
      if (!detail) return
      lineStatusMutation.mutate({ donationId: detail.id, itemId, statusCode: 'APPROVED' })
    },
    approveAll: () => {
      if (!detail) return
      approveAllItemsMutation.mutate(detail.id)
    },
    confirmItem: (itemId) => {
      if (!detail || !itemId) return
      lineStatusMutation.mutate({ donationId: detail.id, itemId, statusCode: 'CONFIRMED' })
    },
    rejectItem: (itemId) => {
      if (!detailId || !itemId) return
      qtyMutation.mutate({ donationId: detailId, itemId, pledgedQty: 0 })
    },
    quickAction: (id, action) => {
      if (action === 'APPROVE_ALL') approveAllItemsMutation.mutate(id)
      if (action === 'CONFIRM_ALL') confirmAllItemsMutation.mutate(id)
      if (action === 'FINALIZE') confirmMutation.mutate(id)
    },
    closeCampaign: () => {
      if (campaignId === 'ALL' || !isValidCampaignId(campaignId)) return
      closeCampaignMutation.mutate(campaignId)
    },
    isLoading: processQuery.isLoading || cashQuery.isLoading || assignedCampaignsQuery.isLoading || campaignOverviewQuery.isLoading,
    errorMessage: processQuery.error?.message || cashQuery.error?.message || detailQuery.error?.message || assignedCampaignsQuery.error?.message || campaignOverviewQuery.error?.message || '',
  }
}
