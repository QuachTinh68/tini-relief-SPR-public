import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'

import { queryKeys } from '../../common/queryKeys'
import { resolveClientErrorMessage } from '../../common/utils/apiError'
import { fetchVolunteerMissionMap } from '../api/volunteerMissionMapApi'
import { fetchVolunteerVerificationRequests } from '../../volunteer-verification/api/volunteerVerificationApi'
import { matchesVolunteerVerificationStatusFilter } from '../../volunteer-verification/utils/volunteerVerificationListFilters'
import {
  missionMapBoundsFilter,
  normalizeMissionMapItems,
  summarizeMissionPins,
} from '../utils/normalizeMissionMapItems'

const DEFAULT_VERIFY_KPI_SIZE = 500

export function useVolunteerMissionMap() {
  const [searchText, setSearchText] = useState('')
  const [bounds, setBounds] = useState(null)
  const [showCampaigns, setShowCampaigns] = useState(true)
  const [showRequests, setShowRequests] = useState(true)

  const { data, isPending, isError, error } = useQuery({
    queryKey: queryKeys.volunteer.missionMap(),
    queryFn: fetchVolunteerMissionMap,
    staleTime: 30_000,
  })

  const verificationKpiQuery = useQuery({
    queryKey: queryKeys.volunteer.verificationList({ search: '', page: 0, size: DEFAULT_VERIFY_KPI_SIZE, scope: 'mission-map' }),
    queryFn: () => fetchVolunteerVerificationRequests({ q: '', page: 0, size: DEFAULT_VERIFY_KPI_SIZE }),
    staleTime: 20_000,
  })

  const verificationOpenCount = useMemo(() => {
    const items = Array.isArray(verificationKpiQuery.data?.items) ? verificationKpiQuery.data.items : []
    return items.filter((row) => matchesVolunteerVerificationStatusFilter(row, 'FIELD_VERIFYING_OPEN')).length
  }, [verificationKpiQuery.data])

  const normalizedItems = useMemo(() => normalizeMissionMapItems(data), [data])

  const normalizedItemsOpenOnly = useMemo(() => {
    return normalizedItems.filter((it) => {
      if (it.kind !== 'request') return true
      return matchesVolunteerVerificationStatusFilter(it, 'FIELD_VERIFYING_OPEN')
    })
  }, [normalizedItems])

  const searchFilteredItems = useMemo(() => {
    const q = searchText.trim().toLowerCase()
    if (!q) return normalizedItemsOpenOnly
    return normalizedItemsOpenOnly.filter((it) => {
      const blob = [it.title, it.location, it.rawCode, it.categoryName, it.severity].filter(Boolean).join(' ').toLowerCase()
      return blob.includes(q)
    })
  }, [normalizedItemsOpenOnly, searchText])

  const items = useMemo(() => {
    return searchFilteredItems.filter((it) => {
      if (it.kind === 'campaign') return showCampaigns
      if (it.kind === 'request') return showRequests
      return true
    })
  }, [searchFilteredItems, showCampaigns, showRequests])

  const summary = useMemo(() => {
    const base = summarizeMissionPins(searchFilteredItems)
    return { ...base, requests: verificationOpenCount }
  }, [searchFilteredItems, verificationOpenCount])

  const visibleItems = useMemo(
    () => items.filter((item) => missionMapBoundsFilter(item, bounds)),
    [items, bounds],
  )

  return {
    loading: isPending,
    error: isError ? resolveClientErrorMessage(error, 'Không tải được bản đồ nhiệm vụ.') : '',
    items,
    visibleItems,
    summary,
    searchText,
    setSearchText,
    setBounds,
    showCampaigns,
    showRequests,
    setShowCampaigns,
    setShowRequests,
    filterBlocksAll: !showCampaigns && !showRequests,
    hasSearchMatches: searchFilteredItems.length > 0,
  }
}
