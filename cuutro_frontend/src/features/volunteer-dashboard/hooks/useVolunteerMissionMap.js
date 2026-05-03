import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'

import { queryKeys } from '../../common/queryKeys'
import { resolveClientErrorMessage } from '../../common/utils/apiError'
import { fetchVolunteerMissionMap } from '../api/volunteerMissionMapApi'
import {
  missionMapBoundsFilter,
  normalizeMissionMapItems,
  summarizeMissionPins,
} from '../utils/normalizeMissionMapItems'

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

  const normalizedItems = useMemo(() => normalizeMissionMapItems(data), [data])

  const searchFilteredItems = useMemo(() => {
    const q = searchText.trim().toLowerCase()
    if (!q) return normalizedItems
    return normalizedItems.filter((it) => {
      const blob = [it.title, it.location, it.rawCode, it.categoryName, it.severity].filter(Boolean).join(' ').toLowerCase()
      return blob.includes(q)
    })
  }, [normalizedItems, searchText])

  const items = useMemo(() => {
    return searchFilteredItems.filter((it) => {
      if (it.kind === 'campaign') return showCampaigns
      if (it.kind === 'request') return showRequests
      return true
    })
  }, [searchFilteredItems, showCampaigns, showRequests])

  const summary = useMemo(() => summarizeMissionPins(searchFilteredItems), [searchFilteredItems])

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
