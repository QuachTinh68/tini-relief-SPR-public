import { useCallback, useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'

import {
  API_BASE_URL,
  DEFAULT_PAGE_SIZE,
} from '../data/campaignListData'
import {
  mapCampaigns,
} from '../utils/campaignListUtils'
import { authFetchJson } from '../../auth/api/authHttp'
import { resolveClientErrorMessage } from '../../common/utils/apiError'
import { queryKeys } from '../../common/queryKeys'

export default function useCampaignList() {
  const [searchText, setSearchText] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [currentPage, setCurrentPage] = useState(0)
  const pageSize = DEFAULT_PAGE_SIZE

  const queryFilters = useMemo(
    () => ({
      status: statusFilter,
      category: categoryFilter,
      search: searchText,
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
      const params = new URLSearchParams()
      if (statusFilter && statusFilter !== 'all') params.set('status', statusFilter)
      if (categoryFilter && categoryFilter !== 'all') params.set('category', categoryFilter)
      if (searchText && searchText.trim()) params.set('search', searchText.trim())
      params.set('page', String(currentPage))
      params.set('size', String(pageSize))

      const endpoint = `${API_BASE_URL}/api/campaigns?${params.toString()}`
      const payload = await authFetchJson(endpoint, undefined, { skipAuth: false })
      if (Array.isArray(payload)) {
        const mapped = mapCampaigns(payload)
        return {
          campaigns: mapped,
          currentPage,
          totalPages: 1,
          totalElements: mapped.length,
          apiError: '',
        }
      }
      if (!Array.isArray(payload.content)) {
        throw new Error('Invalid campaigns payload')
      }
      return {
        campaigns: mapCampaigns(payload.content),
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
