import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'

import { queryKeys } from '../../common/queryKeys'
import { fetchCampaignMapItems } from '../api/campaignMapApi'
import { resolveClientErrorMessage } from '../../common/utils/apiError'

const CATEGORY_KEYWORDS = {
  relief: ['cuu tro'],
  disaster: ['thien tai', 'bao lu', 'bao', 'lu lut'],
  environment: ['moi truong'],
  education: ['giao duc'],
  children: ['tre em', 'thieu nhi'],
  poverty: ['xoa ngheo', 'xoa doi giam ngheo', 'giam ngheo', 'ho ngheo'],
}

function normalizeText(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function matchesCategory(item, categoryKey) {
  const haystack = normalizeText(`${item?.categoryName || ''} ${(item?.categoryCodes || []).join(' ')}`)
  if (!haystack) return categoryKey === 'other'

  const allKnownKeywords = Object.values(CATEGORY_KEYWORDS).flat()
  if (categoryKey === 'other') return !allKnownKeywords.some((k) => haystack.includes(k))

  const keywords = CATEGORY_KEYWORDS[categoryKey] || []
  return keywords.some((keyword) => haystack.includes(keyword))
}

function inBounds(item, bounds) {
  if (!bounds) return true
  return item.lat >= bounds.south
    && item.lat <= bounds.north
    && item.lng >= bounds.west
    && item.lng <= bounds.east
}

/** Cùng quy tắc với SQL `findCampaignMapSummary` nhưng chỉ trên tập `items` đã tải (khớp marker bản đồ sau lọc). */
function summarizeMapItems(list) {
  let active = 0
  let targetReached = 0
  let closed = 0
  for (const it of list) {
    const s = String(it.status || '').toUpperCase()
    if (s === 'FUNDRAISING_OPEN' || s === 'OPERATING') active += 1
    if (s === 'CLOSED' || s === 'ARCHIVED') closed += 1
    const req = Number(it.requested || 0)
    const rec = Number(it.received || 0)
    if (req > 0 && rec >= req) targetReached += 1
  }
  return {
    total: list.length,
    active,
    targetReached,
    closed,
  }
}

export function useCampaignMap() {
  const [searchText, setSearchText] = useState('')
  const [categories, setCategories] = useState(['all'])
  const [status, setStatus] = useState('all')
  const [bounds, setBounds] = useState(null)

  const queryFilters = useMemo(() => ({
    q: searchText.trim(),
    status,
    limit: 1200,
  }), [searchText, status])

  const { data, isPending, isError, error } = useQuery({
    queryKey: queryKeys.campaignMap(queryFilters),
    queryFn: () => fetchCampaignMapItems(queryFilters),
    staleTime: 30_000,
  })

  const rawItems = data || []
  const items = useMemo(() => {
    if (categories.includes('all')) return rawItems
    return rawItems.filter((item) => categories.some((key) => matchesCategory(item, key)))
  }, [rawItems, categories])

  const summary = useMemo(() => summarizeMapItems(items), [items])

  const visibleItems = useMemo(() => items.filter((item) => inBounds(item, bounds)), [items, bounds])

  const toggleCategory = (value) => {
    setCategories((prev) => {
      if (value === 'all') return ['all']
      const current = prev.includes('all') ? [] : [...prev]
      if (current.includes(value)) {
        const next = current.filter((v) => v !== value)
        return next.length ? next : ['all']
      }
      return [...current, value]
    })
  }

  return {
    loading: isPending,
    error: isError ? resolveClientErrorMessage(error, 'Không thể tải dữ liệu bản đồ chiến dịch.') : '',
    items,
    visibleItems,
    summary,
    searchText,
    setSearchText,
    categories,
    toggleCategory,
    status,
    setStatus,
    setBounds,
  }
}
