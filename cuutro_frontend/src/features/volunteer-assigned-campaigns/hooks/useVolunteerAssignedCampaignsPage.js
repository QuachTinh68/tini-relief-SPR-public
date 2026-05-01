import { useEffect, useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { CAMPAIGN_EXTRA, STATUS_META } from '../data/assignedCampaignsSeed'
import {
  confirmVolunteerDonation,
  fetchVolunteerDonationCash,
  fetchVolunteerDonationDetail,
  fetchVolunteerDonationProcess,
  updateVolunteerDonationItemQty,
  updateVolunteerDonationStatus,
} from '../api/volunteerAssignedCampaignsApi'

const TABS = [
  ['ALL', 'Tất cả'],
  ['PENDING', 'Chờ xử lý'],
  ['IN_TRANSIT', 'Đang gửi'],
  ['RECEIVED_PENDING', 'Chờ xác nhận'],
  ['DONE', 'Đã xác nhận'],
  ['CANCELLED', 'Hủy/Từ chối'],
]

const STORE_KEY = 'tini_volunteer_assigned_campaign_donations_v2'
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
const mapUiTabToApi = {
  ALL: 'all',
  PENDING: 'pending',
  IN_TRANSIT: 'shipping',
  RECEIVED_PENDING: 'shipping',
  DONE: 'done',
  CANCELLED: 'rejected',
}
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
  const [acceptedDraft, setAcceptedDraft] = useState({})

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
    queryKey: ['volunteer-donations-process', tab, typeFilter, keyword],
    queryFn: () => fetchVolunteerDonationProcess({
      tab: mapUiTabToApi[tab] || 'all',
      kind: typeFilter,
      q: keyword.trim(),
      page: 0,
      size: 200,
    }),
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

  const processDonations = useMemo(() => {
    const rows = Array.isArray(processQuery.data?.items) ? processQuery.data.items : []
    return rows.map((ticket) => ({
      id: String(ticket.donationId),
      code: ticket.donationCode,
      donor: ticket.donorName || 'Người ủng hộ',
      phone: '',
      campaignId: ticket.campaignName || 'UNKNOWN',
      campaignName: ticket.campaignName || 'Chiến dịch',
      point: '—',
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
  }, [processQuery.data])

  const cashDonations = useMemo(() => {
    const rows = Array.isArray(cashQuery.data?.items) ? cashQuery.data.items : []
    return rows.map((row) => ({
      id: String(row.donationId),
      code: row.donationCode,
      donor: row.donorName || 'Người ủng hộ',
      phone: '',
      campaignId: row.campaignName || 'UNKNOWN',
      campaignName: row.campaignName || 'Chiến dịch',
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
    const map = new Map()
    for (const donation of donations) {
      if (!map.has(donation.campaignId)) {
        map.set(donation.campaignId, {
          id: donation.campaignId,
          code: donation.campaignId.includes('-') ? donation.campaignId : donation.campaignName,
          name: donation.campaignName,
          point: donation.point || 'Điểm tập kết',
          progress: 0,
        })
      }
    }
    return [{ id: 'ALL', code: 'ALL', name: 'Tất cả chiến dịch được giao', point: 'Điểm tập kết', progress: 0 }, ...Array.from(map.values())]
  }, [donations])

  const campaignOptions = useMemo(() => {
    const q = campaignSearch.trim().toLowerCase()
    return campaignBase.filter((campaign) => campaign.id === 'ALL' || !q || `${campaign.code} ${campaign.name}`.toLowerCase().includes(q))
  }, [campaignBase, campaignSearch])

  useEffect(() => {
    if (!campaignOptions.some((item) => item.id === campaignId)) {
      setCampaignIdRaw('ALL')
    }
  }, [campaignId, campaignOptions])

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
      return `${donation.id} ${donation.donor} ${donation.campaignName} ${donation.donorNote || ''}`.toLowerCase().includes(q)
    })
  }, [campaignRows, keyword, tab, typeFilter])

  const cashRows = useMemo(() => campaignRows.filter(isCashDonation), [campaignRows])
  const detail = useMemo(() => {
    if (!detailId) return null
    const base = donations.find((donation) => donation.id === detailId)
    const detailPayload = detailQuery.data
    if (!detailPayload) return base || null
    const mappedItems = Array.isArray(detailPayload.items) ? detailPayload.items.map((item) => ({
      id: String(item.itemId),
      kind: mapKindToUi(item.kindCode),
      name: item.itemName || 'Hạng mục',
      unit: item.unit || '',
      pledged: Number(item.pledgedQty || 0),
      received: Number(item.receivedQty || 0),
      accepted: Number(item.pledgedQty || 0),
      note: '',
    })) : []
    return {
      ...(base || {}),
      id: String(detailPayload.donationId || detailId),
      donor: detailPayload.donorName || base?.donor || 'Người ủng hộ',
      phone: detailPayload.donorPhone || '',
      campaignName: detailPayload.campaignName || base?.campaignName || 'Chiến dịch',
      status: mapStatusToUi(detailPayload.statusCode || base?.status),
      createdAt: detailPayload.createdAt || base?.createdAt || '',
      donorNote: detailPayload.message || base?.donorNote || '',
      items: mappedItems,
    }
  }, [detailId, donations, detailQuery.data])

  const campaignDetail = useMemo(() => {
    const active = campaignOptions.find((campaign) => campaign.id === campaignId) || campaignOptions[0]
    return { ...active, ...(CAMPAIGN_EXTRA[active.id] || {}) }
  }, [campaignId, campaignOptions])

  const tabCounts = useMemo(() => {
    const nonCash = campaignRows.filter((donation) => !isCashDonation(donation))
    return Object.fromEntries(TABS.map(([key]) => [key, key === 'ALL' ? nonCash.length : nonCash.filter((row) => tabOf(row.status) === key).length]))
  }, [campaignRows])

  useEffect(() => {
    if (!detail) {
      setAcceptedDraft({})
      return
    }
    const nextDraft = {}
    for (const item of detail.items || []) nextDraft[item.id] = Number(item.accepted ?? item.pledged ?? 0)
    setAcceptedDraft(nextDraft)
  }, [detailId, detail?.items])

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
    acceptedDraft,
    campaignDetail,
    todayText: nowDateText(),
    updateReceived: () => {},
    updateAccepted: (itemId, value) => setAcceptedDraft((prev) => ({ ...prev, [itemId]: Number(value || 0) })),
    saveApproved: (itemId) => {
      if (!detailId) return
      qtyMutation.mutate({ donationId: detailId, itemId, pledgedQty: Number(acceptedDraft[itemId] || 0) })
    },
    approveItem: (itemId) => {
      if (!detail) return
      const item = detail.items.find((x) => x.id === itemId)
      if (!item) return
      qtyMutation.mutate({ donationId: detail.id, itemId, pledgedQty: Number(item.received || 0) })
    },
    approveAll: () => {
      if (!detail) return
      detail.items.filter((item) => item.kind !== 'CASH').forEach((item) => {
        qtyMutation.mutate({ donationId: detail.id, itemId: item.id, pledgedQty: Number(item.received || 0) })
      })
    },
    rejectItem: () => {
      if (!detailId) return
      statusMutation.mutate({ donationId: detailId, statusCode: 'NEED_MORE_INFO' })
    },
    quickAction: (id, action) => {
      if (action === 'CONTACT') statusMutation.mutate({ donationId: id, statusCode: 'SCHEDULED' })
      if (action === 'FINALIZE') confirmMutation.mutate(id)
    },
    isLoading: processQuery.isLoading || cashQuery.isLoading,
    errorMessage: processQuery.error?.message || cashQuery.error?.message || detailQuery.error?.message || '',
  }
}
