import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'

import { fetchAdminCampaignKpi, fetchCampaignsPage } from '../api/adminCampaignsApi'
import { fetchAdminCampaignPins, setAdminCampaignPin } from '../api/campaignPinsApi'
import CampaignsManagerGrid from '../components/CampaignsManagerGrid'
import CampaignsManagerKpiStrip from '../components/CampaignsManagerKpiStrip'
import CampaignsManagerListTable from '../components/CampaignsManagerListTable'
import CampaignsManagerToolbar from '../components/CampaignsManagerToolbar'
import CampaignsViewToggle from '../components/CampaignsViewToggle'
import { queryKeys } from '../../../common/queryKeys'
import { resolveApiMediaUrl } from '../../../common/utils/resolveApiMediaUrl'
import { formatLocationTitleCase } from '../../../campaign-list/utils/campaignListUtils'
import {
  savePinnedCampaignIds,
  sortCampaignRowsWithPins,
} from '../utils/campaignPinsStorage'

import '../styles/adminCampaignsManager.css'

const VIEW_KEY = 'admin_campaigns_view_v1'
const DEFAULT_PAGE_SIZE = 12
const PAGE_SIZE_OPTIONS = [12, 16, 24, 50]

const STATUS_OPTIONS = [
  { value: 'ALL', label: 'Tất cả trạng thái' },
  { value: 'READY', label: 'Chờ mở' },
  { value: 'FUNDRAISING_OPEN', label: 'Đang mở' },
  { value: 'CLOSED', label: 'Đã kết thúc' },
]

function deriveCampaignStatusByDates(rawStatus, fundraisingStartAt, fundraisingEndAt) {
  const statusUpper = String(rawStatus || '').toUpperCase()
  // Source of truth should be backend status (admin can reopen campaigns without changing dates).
  // Only fall back to deriving by dates when backend does not provide a recognized status.
  if (['DRAFT', 'READY', 'FUNDRAISING_OPEN', 'FUNDRAISING_CLOSED', 'OPERATING', 'CLOSED', 'ARCHIVED'].includes(statusUpper)) {
    return statusUpper
  }

  const now = Date.now()
  const startMs = fundraisingStartAt ? new Date(fundraisingStartAt).getTime() : NaN
  const endMs = fundraisingEndAt ? new Date(fundraisingEndAt).getTime() : NaN
  const hasStart = Number.isFinite(startMs)
  const hasEnd = Number.isFinite(endMs)

  if (hasStart && now < startMs) return 'READY'
  if (hasStart && hasEnd && now >= startMs && now < endMs) return 'FUNDRAISING_OPEN'
  if (hasEnd && now >= endMs) return 'CLOSED'
  return statusUpper
}

function mapCampaignRow(raw) {
  const rawStatus = String(raw?.status || '').toUpperCase()
  const fundraisingStartAt = raw?.fundraisingStartAt || null
  const fundraisingEndAt = raw?.fundraisingEndAt || null
  return {
    id: String(raw?.id || ''),
    title: raw?.title || '—',
    story: raw?.story || '',
    rawStatus,
    status: deriveCampaignStatusByDates(rawStatus, fundraisingStartAt, fundraisingEndAt),
    location: formatLocationTitleCase(raw?.location) || '—',
    categoryName: raw?.categoryName || '—',
    imageUrl: resolveApiMediaUrl(raw?.imageUrl),
    requested: Number(raw?.requested ?? 0),
    received: Number(raw?.received ?? 0),
    donors: Number(raw?.donors ?? 0),
    fundraisingStartAt,
    fundraisingEndAt,
  }
}

function buildPageItems(page, totalPages) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }).map((_, index) => index)
  }
  const first = 0
  const last = totalPages - 1
  const start = Math.max(1, page - 1)
  const end = Math.min(last - 1, page + 1)
  const items = [first]
  if (start > 1) items.push('left-ellipsis')
  for (let i = start; i <= end; i += 1) items.push(i)
  if (end < last - 1) items.push('right-ellipsis')
  items.push(last)
  return items
}

const CAMPAIGN_STATUS_FILTERS = new Set(['ALL', 'DRAFT', 'READY', 'FUNDRAISING_OPEN', 'FUNDRAISING_CLOSED', 'OPERATING', 'CLOSED', 'ARCHIVED'])

export default function CampaignsListContainer() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState(() => {
    const fromUrl = String(searchParams.get('status') || 'ALL').toUpperCase()
    return CAMPAIGN_STATUS_FILTERS.has(fromUrl) ? fromUrl : 'ALL'
  })
  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE)
  const [viewMode, setViewMode] = useState(() =>
    typeof localStorage !== 'undefined' && localStorage.getItem(VIEW_KEY) === 'grid' ? 'grid' : 'list',
  )
  const queryClient = useQueryClient()
  const [pinnedIds, setPinnedIds] = useState([])

  const pinsQuery = useQuery({
    queryKey: queryKeys.adminCampaignPins(),
    queryFn: fetchAdminCampaignPins,
  })

  useEffect(() => {
    if (Array.isArray(pinsQuery.data)) {
      setPinnedIds(pinsQuery.data)
      savePinnedCampaignIds(pinsQuery.data)
    }
  }, [pinsQuery.data])

  const kpiQuery = useQuery({
    queryKey: queryKeys.admin.campaignsKpi(),
    queryFn: fetchAdminCampaignKpi,
  })

  const listFilters = useMemo(
    () => ({
      status: status === 'ALL' ? undefined : status,
      search: search.trim() || undefined,
      page,
      size: pageSize,
    }),
    [status, search, page, pageSize],
  )

  const listQuery = useQuery({
    queryKey: queryKeys.admin.campaignsList(listFilters),
    queryFn: () =>
      fetchCampaignsPage({
        status: listFilters.status,
        search: listFilters.search,
        page: listFilters.page,
        size: listFilters.size,
      }),
  })

  const rows = useMemo(() => {
    const content = listQuery.data?.content
    if (!Array.isArray(content)) return []
    return sortCampaignRowsWithPins(content.map(mapCampaignRow), pinnedIds)
  }, [listQuery.data, pinnedIds])

  async function handleTogglePin(campaignId) {
    const id = String(campaignId || '').trim()
    if (!id) return
    const nextPinned = !pinnedIds.includes(id)
    try {
      await setAdminCampaignPin(id, nextPinned)
      const nextIds = nextPinned
        ? [...pinnedIds.filter((x) => x !== id), id]
        : pinnedIds.filter((x) => x !== id)
      setPinnedIds(nextIds)
      savePinnedCampaignIds(nextIds)
      queryClient.invalidateQueries({ queryKey: queryKeys.adminCampaignPins() })
      queryClient.invalidateQueries({ queryKey: queryKeys.campaignFeatured() })
    } catch {
      // giữ trạng thái cũ nếu API lỗi
    }
  }

  function persistView(next) {
    setViewMode(next)
    localStorage.setItem(VIEW_KEY, next)
  }

  function goDetail(id) {
    navigate(`/admin/campaigns/${id}`)
  }

  const clearFiltersAndSearch = () => {
    setSearch('')
    setStatus('ALL')
    setPage(0)
  }

  const kpi = kpiQuery.data || {}
  const totalPages = Number(listQuery.data?.totalPages ?? 0)
  const totalElements = Number(listQuery.data?.totalElements ?? 0)
  const currentSize = Number(listQuery.data?.size ?? pageSize)
  const start = totalElements === 0 ? 0 : page * currentSize + 1
  const end = totalElements === 0 ? 0 : Math.min(totalElements, (page + 1) * currentSize)
  const pageItems = buildPageItems(page, totalPages)
  const isFirst = page <= 0
  const isLast = page >= totalPages - 1
  const err = listQuery.isError ? listQuery.error?.message || 'Không tải được danh sách.' : ''

  return (
    <div className="acm-root">
      <h1 className="acm-page-h1">Quản lý chiến dịch</h1>
      {kpiQuery.isError ? <p className="acm-banner-error">Không tải được KPI tổng quan.</p> : null}
      {!kpiQuery.isError ? (
        <CampaignsManagerKpiStrip
          total={Number(kpi.total ?? 0)}
          pending={Number(kpi.pending ?? 0)}
          active={Number(kpi.active ?? 0)}
          ended={Number(kpi.ended ?? 0)}
        />
      ) : null}

      <section className="acm-panel">
        <div className="acm-section-head">
          <div>
            <h2>Danh sách chiến dịch</h2>
          </div>
          <CampaignsViewToggle
            viewMode={viewMode}
            onList={() => persistView('list')}
            onGrid={() => persistView('grid')}
          />
        </div>

        <CampaignsManagerToolbar
          search={search}
          onSearchChange={(v) => {
            setSearch(v)
            setPage(0)
          }}
          status={status}
          onStatusChange={(v) => {
            setStatus(v)
            setPage(0)
          }}
          statusOptions={STATUS_OPTIONS}
        />

        {listQuery.isPending ? <p className="acm-muted">Đang tải…</p> : null}
        {err ? <p className="acm-banner-error">{err}</p> : null}

        {!listQuery.isPending && !err && viewMode === 'list' ? (
          <CampaignsManagerListTable
            rows={rows}
            onRowNavigate={goDetail}
            showActionsColumn
            pinnedIds={pinnedIds}
            onTogglePin={handleTogglePin}
            appliedSearchQuery={search.trim()}
            onClearFilters={clearFiltersAndSearch}
          />
        ) : null}
        {!listQuery.isPending && !err && viewMode === 'grid' ? (
          <CampaignsManagerGrid
            rows={rows}
            onCardNavigate={goDetail}
            pinnedIds={pinnedIds}
            onTogglePin={handleTogglePin}
            appliedSearchQuery={search.trim()}
            onClearFilters={clearFiltersAndSearch}
          />
        ) : null}

        {totalElements > 0 ? (
          <div className="acm-pager">
            <div className="acm-pager-meta">
              <span>Hiển thị <strong>{start}-{end}</strong> / {totalElements} chiến dịch</span>
              <label className="acm-size-picker">
                <span>Mỗi trang</span>
                <select value={currentSize} onChange={(event) => { setPageSize(Number(event.target.value)); setPage(0) }}>
                  {PAGE_SIZE_OPTIONS.map((option) => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
              </label>
            </div>
            <div className="acm-page-controls">
              <button type="button" className="acm-btn-light acm-page-nav" disabled={isFirst} onClick={() => setPage((p) => Math.max(0, p - 1))}>
                <i className="fa-solid fa-chevron-left" /> Trước
              </button>
              {pageItems.map((item) => {
                if (typeof item !== 'number') return <span key={item} className="acm-page-ellipsis">...</span>
                return (
                  <button
                    type="button"
                    key={item}
                    className={`acm-btn-light acm-page-btn ${item === page ? 'active' : ''}`.trim()}
                    onClick={() => setPage(item)}
                  >
                    {item + 1}
                  </button>
                )
              })}
              <button
                type="button"
                className="acm-btn-light acm-page-nav"
                disabled={isLast}
                onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
              >
                Sau <i className="fa-solid fa-chevron-right" />
              </button>
            </div>
          </div>
        ) : null}
      </section>
    </div>
  )
}
