import { useCallback, useEffect, useMemo, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'

import {
  CAMPAIGN_PINS_STORAGE_KEY,
  loadPinnedCampaignIds,
  sortCampaignRowsWithPins,
} from '../../admin/campaigns/utils/campaignPinsStorage'

import {
  API_BASE_URL,
  DEFAULT_PAGE_SIZE,
} from '../data/campaignListData'
import {
  mapCampaigns,
  matchesCampaignRelativeSearch,
} from '../utils/campaignListUtils'
import { authFetchJson } from '../../auth/api/authHttp'
import { resolveClientErrorMessage } from '../../common/utils/apiError'
import { queryKeys } from '../../common/queryKeys'

const PIN_FETCH_SIZE = 500

function paginateCampaignList(mapped, currentPage, pageSize) {
  const total = mapped.length
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const safePage = Math.min(Math.max(0, currentPage), totalPages - 1)
  const campaigns = mapped.slice(safePage * pageSize, safePage * pageSize + pageSize)
  return {
    campaigns,
    currentPage: safePage,
    totalPages,
    totalElements: total,
    apiError: '',
  }
}

function orderCampaignsWithPins(rows) {
  const pinnedIds = loadPinnedCampaignIds()
  if (!pinnedIds.length) return rows
  return sortCampaignRowsWithPins(rows, pinnedIds)
}

export default function useCampaignList() {
  const queryClient = useQueryClient()
  const [searchText, setSearchText] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [currentPage, setCurrentPage] = useState(0)
  const pageSize = DEFAULT_PAGE_SIZE

  useEffect(() => {
    const reload = () => {
      queryClient.invalidateQueries({ queryKey: ['campaign-list'] })
    }
    window.addEventListener('campaign-pins-changed', reload)
    const onStorage = (event) => {
      if (event.key === CAMPAIGN_PINS_STORAGE_KEY) reload()
    }
    window.addEventListener('storage', onStorage)
    return () => {
      window.removeEventListener('campaign-pins-changed', reload)
      window.removeEventListener('storage', onStorage)
    }
  }, [queryClient])

  const queryFilters = useMemo(
    () => ({
      status: statusFilter,
      category: categoryFilter,
      search: searchText,
      searchMode: Boolean(searchText?.trim()),
      page: currentPage,
      size: pageSize,
    }),
    [statusFilter, categoryFilter, searchText, currentPage, pageSize],
  )

  const {
    data,
    isPending: loading,
    isError,
    error,
  } = useQuery({
    queryKey: queryKeys.campaignList(queryFilters),
    placeholderData: (previous) => previous,
    queryFn: async () => {
      const hasSearch = Boolean(searchText && searchText.trim())
      const pinnedIds = loadPinnedCampaignIds()
      const usePinnedOrder = pinnedIds.length > 0
      const params = new URLSearchParams()
      if (statusFilter && statusFilter !== 'all') params.set('status', statusFilter)
      if (categoryFilter && categoryFilter !== 'all') params.set('category', categoryFilter)
      if (!hasSearch && searchText && searchText.trim()) params.set('search', searchText.trim())

      const clientPaged = hasSearch || usePinnedOrder
      params.set('page', '0')
      params.set('size', String(hasSearch ? 200 : usePinnedOrder ? PIN_FETCH_SIZE : pageSize))
      if (!clientPaged) {
        params.set('page', String(currentPage))
        params.set('size', String(pageSize))
      }

      const endpoint = `${API_BASE_URL}/api/campaigns?${params.toString()}`
      const payload = await authFetchJson(endpoint, undefined, { skipAuth: false })
      if (Array.isArray(payload)) {
        let mapped = mapCampaigns(payload)
        if (hasSearch) {
          mapped = mapped.filter((campaign) => matchesCampaignRelativeSearch(campaign, searchText))
        }
        mapped = orderCampaignsWithPins(mapped)
        if (clientPaged) {
          return paginateCampaignList(mapped, currentPage, pageSize)
        }
        return {
          campaigns: mapped,
          currentPage,
          totalPages: Math.max(1, Math.ceil(mapped.length / pageSize)),
          totalElements: mapped.length,
          apiError: '',
        }
      }
      if (!Array.isArray(payload.content)) {
        throw new Error('Invalid campaigns payload')
      }
      let mapped = mapCampaigns(payload.content)
      if (hasSearch) {
        mapped = mapped.filter((campaign) => matchesCampaignRelativeSearch(campaign, searchText))
      }
      mapped = orderCampaignsWithPins(mapped)
      if (clientPaged) {
        return paginateCampaignList(mapped, currentPage, pageSize)
      }

      return {
        campaigns: mapped,
        currentPage: payload.page ?? currentPage,
        totalPages: Math.max(1, payload.totalPages ?? 1),
        totalElements: payload.totalElements ?? payload.content.length,
        apiError: '',
      }
    },
  })

  const finalData = data || {
    campaigns: [],
    currentPage,
    totalPages: 1,
    totalElements: 0,
    apiError: isError
      ? resolveClientErrorMessage(error, 'Không thể tải dữ liệu chiến dịch từ máy chủ.')
      : '',
  }

  const fetchCampaigns = useCallback((filters = {}) => {
    if (Object.prototype.hasOwnProperty.call(filters, 'status')) setStatusFilter(filters.status || 'all')
    if (Object.prototype.hasOwnProperty.call(filters, 'category')) setCategoryFilter(filters.category || 'all')
    if (Object.prototype.hasOwnProperty.call(filters, 'search')) setSearchText(filters.search || '')
    if (Object.prototype.hasOwnProperty.call(filters, 'page')) setCurrentPage(filters.page || 0)
  }, [])

  return {
    apiError: finalData.apiError,
    campaigns: finalData.campaigns,
    categoryFilter,
    currentPage: finalData.currentPage,
    fetchCampaigns,
    loading,
    pageSize,
    searchText,
    setCategoryFilter,
    setCurrentPage,
    setSearchText,
    setStatusFilter,
    statusFilter,
    totalElements: finalData.totalElements,
    totalPages: finalData.totalPages,
  }
}
