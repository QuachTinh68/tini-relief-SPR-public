import '../../components/history/ui/campaign-closed/closedCampaign.css'
import '../../components/history/ui/campaign-closed/report.css'

import { useEffect, useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'

import CampaignsManagerGrid from '../admin/campaigns/components/CampaignsManagerGrid'
import CampaignsManagerListTable from '../admin/campaigns/components/CampaignsManagerListTable'
import CampaignsManagerToolbar from '../admin/campaigns/components/CampaignsManagerToolbar'
import CampaignsViewToggle from '../admin/campaigns/components/CampaignsViewToggle'
import '../admin/campaigns/styles/adminCampaignsManager.css'
import { queryKeys } from '../common/queryKeys'
import { resolveApiMediaUrl } from '../common/utils/resolveApiMediaUrl'
import CampaignClosedContainer from '../history/campaign-closed/CampaignClosedContainer'
import { fetchVolunteerCloseoutAssignedCampaigns } from '../history/campaign-closed/api/volunteerCloseoutApi'

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

const VIEW_KEY = 'volunteer_closeout_reports_view_v1'
const DEFAULT_PAGE_SIZE = 12
const PAGE_SIZE_OPTIONS = [12, 16, 24, 50]

const STATUS_OPTIONS = [
  { value: 'ALL', label: 'Tất cả trạng thái' },
  { value: 'CLOSED', label: 'Đã kết thúc' },
  { value: 'ARCHIVED', label: 'Lưu trữ' },
]

function mapVolunteerCloseoutRow(raw) {
  const rawStatus = String(raw?.status || '').toUpperCase()
  const fundraisingStartAt = raw?.fundraisingStartAt || null
  const fundraisingEndAt = raw?.fundraisingEndAt || null
  const reportReady = Boolean(raw?.reportReady)
  return {
    id: String(raw?.campaignId || ''),
    title: raw?.name || '—',
    story: '',
    rawStatus,
    status: reportReady ? 'VOL_CLOSEOUT_REPORTED' : 'VOL_CLOSEOUT_PENDING',
    reportReady,
    location: raw?.location || '—',
    categoryName: raw?.categoryName || '—',
    imageUrl: resolveApiMediaUrl(raw?.imageUrl),
    requested: Number(raw?.requestedAmount ?? 0),
    received: Number(raw?.receivedAmount ?? 0),
    donors: Number(raw?.donorCount ?? 0),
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

export default function VolunteerCampaignCloseoutReportsView({ selectedCampaignId, onSelectCampaign, onBack }) {
  const navigate = useNavigate()
  const q = useQuery({
    queryKey: queryKeys.volunteer.closeoutAssignedCampaigns(),
    queryFn: fetchVolunteerCloseoutAssignedCampaigns,
  })

  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('ALL')
  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE)
  const [viewMode, setViewMode] = useState(() =>
    typeof localStorage !== 'undefined' && localStorage.getItem(VIEW_KEY) === 'grid' ? 'grid' : 'list',
  )

  const campaigns = q.data || []
  const selectedId = String(selectedCampaignId || '').trim()
  const selectedValid = UUID_PATTERN.test(selectedId)
  const active = selectedValid ? campaigns.find((c) => String(c.campaignId) === selectedId) : null

  function persistView(next) {
    setViewMode(next)
    localStorage.setItem(VIEW_KEY, next)
  }

  const filteredRaw = useMemo(() => {
    const qq = search.trim().toLowerCase()
    return campaigns.filter((c) => {
      const st = String(c.status || '').toUpperCase()
      if (status !== 'ALL' && st !== status) return false
      if (!qq) return true
      const blob = [c.name, c.code, c.location, c.categoryName, String(c.campaignId || '')].join(' ').toLowerCase()
      return blob.includes(qq)
    })
  }, [campaigns, search, status])

  const totalFiltered = filteredRaw.length
  const totalPages = Math.max(1, Math.ceil(totalFiltered / pageSize))

  useEffect(() => {
    if (page > totalPages - 1) setPage(Math.max(0, totalPages - 1))
  }, [totalPages, page])

  const safePage = Math.min(page, totalPages - 1)

  const rows = useMemo(() => {
    const start = safePage * pageSize
    return filteredRaw.slice(start, start + pageSize).map(mapVolunteerCloseoutRow)
  }, [filteredRaw, safePage, pageSize])

  const totalElements = totalFiltered
  const startIdx = totalElements === 0 ? 0 : safePage * pageSize + 1
  const endIdx = totalElements === 0 ? 0 : Math.min(totalElements, (safePage + 1) * pageSize)
  const pageItems = buildPageItems(safePage, totalPages)
  const isFirst = safePage <= 0
  const isLast = safePage >= totalPages - 1
  const err = q.isError ? q.error?.message || 'Không tải được danh sách.' : ''

  if (selectedValid) {
    if (q.isPending) {
      return (
        <div className="acm-root">
          <p className="acm-muted">Đang tải chiến dịch…</p>
        </div>
      )
    }
    if (q.isError) {
      return (
        <div className="acm-root">
          <p className="acm-banner-error">Không tải được danh sách chiến dịch được giao.</p>
          <button type="button" className="acm-btn-light" onClick={onBack}>
            Quay lại
          </button>
        </div>
      )
    }
    if (active) {
      return (
        <div className="volunteer-closeout-wrap">
          <div className="acm-root">
            <button type="button" className="acm-btn-light acm-page-nav" style={{ marginBottom: 12 }} onClick={onBack}>
              <i className="fa-solid fa-chevron-left" /> Danh sách chiến dịch
            </button>
          </div>
          <CampaignClosedContainer campaignId={selectedId} variant="volunteer" />
        </div>
      )
    }
    return (
      <div className="acm-root">
        <p className="acm-banner-error">Không tìm thấy chiến dịch hoặc bạn không có quyền.</p>
        <button type="button" className="acm-btn-light" onClick={onBack}>
          Quay lại danh sách
        </button>
      </div>
    )
  }

  return (
    <div className="acm-root volunteer-closeout-wrap">
      <h1 className="acm-page-h1">Báo cáo chiến dịch</h1>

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

        {q.isPending ? <p className="acm-muted">Đang tải…</p> : null}
        {err ? <p className="acm-banner-error">{err}</p> : null}

        {!q.isPending && !err && campaigns.length === 0 ? (
          <div className="acm-empty" role="status" aria-live="polite">
            <div className="acm-empty-illus" aria-hidden>
              <i className="fa-regular fa-file-lines" />
            </div>
            <h3 className="acm-empty-title">Chưa có báo cáo chiến dịch nào</h3>
            <p className="acm-empty-desc">
              Hiện tại không có chiến dịch đã kết thúc nào khớp với điểm tập kết của bạn.
            </p>
          </div>
        ) : null}

        {!q.isPending && !err && campaigns.length > 0 && totalFiltered === 0 ? (
          <div className="acm-empty acm-empty--compact" role="status" aria-live="polite">
            <div className="acm-empty-illus" aria-hidden>
              <i className="fa-solid fa-magnifying-glass" />
            </div>
            <h3 className="acm-empty-title">Không có chiến dịch phù hợp bộ lọc</h3>
            <p className="acm-empty-desc">Vui lòng thử lại với từ khóa khác hoặc thay đổi trạng thái.</p>
            <button
              type="button"
              className="acm-btn-light"
              onClick={() => {
                setSearch('')
                setStatus('ALL')
                setPage(0)
              }}
            >
              <i className="fa-solid fa-filter-circle-xmark" /> Xóa bộ lọc
            </button>
          </div>
        ) : null}

        {viewMode === 'list' && rows.length > 0 ? (
          <CampaignsManagerListTable
            rows={rows}
            onRowNavigate={onSelectCampaign}
            statusColumnLabel="Báo cáo"
            showActionsColumn
          />
        ) : null}
        {viewMode === 'grid' && rows.length > 0 ? (
          <CampaignsManagerGrid rows={rows} onCardNavigate={onSelectCampaign} />
        ) : null}

        {totalElements > 0 ? (
          <div className="acm-pager">
            <div className="acm-pager-meta">
              <span>
                Hiển thị <strong>{startIdx}-{endIdx}</strong> / {totalElements} chiến dịch
              </span>
              <label className="acm-size-picker">
                <span>Mỗi trang</span>
                <select
                  value={pageSize}
                  onChange={(event) => {
                    setPageSize(Number(event.target.value))
                    setPage(0)
                  }}
                >
                  {PAGE_SIZE_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <div className="acm-page-controls">
              <button
                type="button"
                className="acm-btn-light acm-page-nav"
                disabled={isFirst}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
              >
                <i className="fa-solid fa-chevron-left" /> Trước
              </button>
              {pageItems.map((item) => {
                if (typeof item !== 'number') return <span key={item} className="acm-page-ellipsis">...</span>
                return (
                  <button
                    type="button"
                    key={item}
                    className={`acm-btn-light acm-page-btn ${item === safePage ? 'active' : ''}`.trim()}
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
