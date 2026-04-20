import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'

import { fetchAdminCampaignKpi, fetchCampaignsPage } from '../api/adminCampaignsApi'
import CampaignsManagerGrid from '../components/CampaignsManagerGrid'
import CampaignsManagerKpiStrip from '../components/CampaignsManagerKpiStrip'
import CampaignsManagerListTable from '../components/CampaignsManagerListTable'
import CampaignsManagerToolbar from '../components/CampaignsManagerToolbar'
import CampaignsViewToggle from '../components/CampaignsViewToggle'
import { queryKeys } from '../../../common/queryKeys'
import { resolveApiMediaUrl } from '../../../common/utils/resolveApiMediaUrl'

import '../styles/adminCampaignsManager.css'

const VIEW_KEY = 'admin_campaigns_view_v1'
const PAGE_SIZE = 12

const STATUS_OPTIONS = [
  { value: 'ALL', label: 'Tất cả trạng thái' },
  { value: 'DRAFT', label: 'DRAFT' },
  { value: 'READY', label: 'READY' },
  { value: 'FUNDRAISING_OPEN', label: 'FUNDRAISING_OPEN' },
  { value: 'FUNDRAISING_CLOSED', label: 'FUNDRAISING_CLOSED' },
  { value: 'OPERATING', label: 'OPERATING' },
  { value: 'CLOSED', label: 'CLOSED' },
  { value: 'ARCHIVED', label: 'ARCHIVED' },
]

function mapCampaignRow(raw) {
  return {
    id: String(raw?.id || ''),
    title: raw?.title || '—',
    story: raw?.story || '',
    status: String(raw?.status || '').toUpperCase(),
    location: raw?.location || '—',
    categoryName: raw?.categoryName || '—',
    imageUrl: resolveApiMediaUrl(raw?.imageUrl),
    requested: Number(raw?.requested ?? 0),
    received: Number(raw?.received ?? 0),
    donors: Number(raw?.donors ?? 0),
  }
}

export default function CampaignsListContainer() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('ALL')
  const [page, setPage] = useState(0)
  const [viewMode, setViewMode] = useState(() =>
    typeof localStorage !== 'undefined' && localStorage.getItem(VIEW_KEY) === 'grid' ? 'grid' : 'list',
  )

  const kpiQuery = useQuery({
    queryKey: queryKeys.admin.campaignsKpi(),
    queryFn: fetchAdminCampaignKpi,
  })

  const listFilters = useMemo(
    () => ({
      status: status === 'ALL' ? undefined : status,
      search: search.trim() || undefined,
      page,
      size: PAGE_SIZE,
    }),
    [status, search, page],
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
    return content.map(mapCampaignRow)
  }, [listQuery.data])

  function persistView(next) {
    setViewMode(next)
    localStorage.setItem(VIEW_KEY, next)
  }

  function goDetail(id) {
    navigate(`/admin/campaigns/${id}`)
  }

  const kpi = kpiQuery.data || {}
  const totalPages = listQuery.data?.totalPages ?? 0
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

        {!listQuery.isPending && !err && rows.length === 0 ? (
          <p className="acm-muted">Không có chiến dịch phù hợp bộ lọc.</p>
        ) : null}

        {viewMode === 'list' && rows.length > 0 ? (
          <CampaignsManagerListTable rows={rows} onRowNavigate={goDetail} />
        ) : null}
        {viewMode === 'grid' && rows.length > 0 ? (
          <CampaignsManagerGrid rows={rows} onCardNavigate={goDetail} />
        ) : null}

        {totalPages > 1 ? (
          <div className="acm-pager">
            <button type="button" className="acm-btn-light" disabled={page <= 0} onClick={() => setPage((p) => p - 1)}>
              Trang trước
            </button>
            <span className="acm-muted">
              Trang {page + 1} / {totalPages}
            </span>
            <button
              type="button"
              className="acm-btn-light"
              disabled={page >= totalPages - 1}
              onClick={() => setPage((p) => p + 1)}
            >
              Trang sau
            </button>
          </div>
        ) : null}
      </section>
    </div>
  )
}
