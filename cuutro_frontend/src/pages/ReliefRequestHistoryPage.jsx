import { useEffect, useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useNavigate, useSearchParams } from 'react-router-dom'

import logo from '../assets/images/logos/logo.png'
import Footer from '../components/landing/Footer'
import FloatingNavbar from '../components/shared/FloatingNavbar'
import { fetchRequestHistoryList } from '../features/request-history/api/requestHistoryApi'
import RequestHistoryFilters from '../features/request-history/components/RequestHistoryFilters'
import RequestHistoryHeader from '../features/request-history/components/RequestHistoryHeader'
import RequestHistoryPagination from '../features/request-history/components/RequestHistoryPagination'
import RequestHistorySummaryCards from '../features/request-history/components/RequestHistorySummaryCards'
import RequestHistoryTable from '../features/request-history/components/RequestHistoryTable'
import { RELIEF_REQUEST_STATUS } from '../features/common/constants/reliefRequestStatus'
import { matchesQuery, normalizeRequestStatus, toHistoryListItem } from '../features/request-history/utils/requestHistoryMapper'

const PROCESSING_STATUSES = [
  RELIEF_REQUEST_STATUS.SUBMITTED,
  RELIEF_REQUEST_STATUS.TRIAGE_PENDING,
  RELIEF_REQUEST_STATUS.FIELD_VERIFYING,
]

const COMPLETED_STATUSES = [
  RELIEF_REQUEST_STATUS.VERIFIED,
  RELIEF_REQUEST_STATUS.CONVERTED_TO_CAMPAIGN,
  RELIEF_REQUEST_STATUS.CLOSED,
]
import '../features/request-history/styles/requestHistory.css'

function matchesStatusFilter(rowStatus, filterStatus) {
  if (!filterStatus || filterStatus === 'ALL') return true

  // Backward compatibility for old URL params.
  if (filterStatus === 'IN_PROGRESS') return PROCESSING_STATUSES.includes(rowStatus)
  if (filterStatus === 'DONE') return COMPLETED_STATUSES.includes(rowStatus)

  return rowStatus === normalizeRequestStatus(filterStatus)
}

export default function ReliefRequestHistoryPage() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const initialPage = Number(searchParams.get('page') || 1)
  const [status, setStatus] = useState(searchParams.get('status') || 'ALL')
  const [severity, setSeverity] = useState(searchParams.get('severity') || '')
  const [query, setQuery] = useState(searchParams.get('q') || '')
  const [page, setPage] = useState(Number.isFinite(initialPage) && initialPage > 0 ? initialPage : 1)
  const pageSize = 5

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['relief-request-history'],
    queryFn: fetchRequestHistoryList,
  })

  const rows = useMemo(
    () => (Array.isArray(data) ? data.map(toHistoryListItem) : []),
    [data],
  )

  const filteredRows = useMemo(() => rows
    .filter((row) => matchesStatusFilter(row.status, status))
    .filter((row) => !severity || row.severity === severity)
    .filter((row) => matchesQuery(row, query)), [rows, status, severity, query])

  const summaryBaseRows = useMemo(() => rows
    .filter((row) => !severity || row.severity === severity)
    .filter((row) => matchesQuery(row, query)), [rows, severity, query])

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / pageSize))
  const safePage = Math.max(1, Math.min(page, totalPages))
  const pagedRows = filteredRows.slice((safePage - 1) * pageSize, safePage * pageSize)

  const summary = useMemo(() => ({
    total: summaryBaseRows.length,
    processing: summaryBaseRows.filter((x) => PROCESSING_STATUSES.includes(x.status)).length,
    needMore: summaryBaseRows.filter((x) => x.status === RELIEF_REQUEST_STATUS.NEED_MORE_INFO).length,
    accepted: summaryBaseRows.filter((x) => COMPLETED_STATUSES.includes(x.status)).length,
  }), [summaryBaseRows])

  const currentSearch = useMemo(() => {
    const next = new URLSearchParams()
    if (status && status !== 'ALL') next.set('status', status)
    if (severity) next.set('severity', severity)
    if (query) next.set('q', query)
    if (safePage > 1) next.set('page', String(safePage))
    return next
  }, [status, severity, query, safePage])

  useEffect(() => {
    if (page !== safePage) setPage(safePage)
  }, [page, safePage])

  useEffect(() => {
    setSearchParams(currentSearch, { replace: true })
  }, [currentSearch, setSearchParams])

  return (
    <div className="rh-page">
      <FloatingNavbar brandLabel="TiNi Relief" brandLogoSrc={logo} />
      <main className="rh-main">
        <div className="rh-shell">
          <RequestHistoryHeader
            onRefresh={() => refetch()}
            onCreate={() => navigate('/relief-request/create?step=1')}
          />

          <RequestHistorySummaryCards
            total={summary.total}
            processing={summary.processing}
            needMore={summary.needMore}
            accepted={summary.accepted}
            activeKey={status}
            onSelect={(key) => {
              setStatus(key)
              setPage(1)
            }}
          />

          <section className="rh-panel">
            <div className="rh-section-head">
              <h2>Danh sách yêu cầu</h2>
            </div>

            <RequestHistoryFilters
              status={status}
              severity={severity}
              query={query}
              onStatusChange={(value) => { setStatus(value); setPage(1) }}
              onSeverityChange={(value) => { setSeverity(value); setPage(1) }}
              onQueryChange={(value) => { setQuery(value); setPage(1) }}
              onClear={() => {
                setStatus('ALL')
                setSeverity('')
                setQuery('')
                setPage(1)
              }}
            />

            {isLoading ? (
              <div className="rh-empty">
                <h3>Đang tải dữ liệu</h3>
                <p>Hệ thống đang đồng bộ lịch sử yêu cầu của bạn.</p>
              </div>
            ) : null}

            {isError ? (
              <div className="rh-empty">
                <h3>Không thể tải dữ liệu</h3>
                <p>{error?.message || 'Vui lòng thử lại sau.'}</p>
              </div>
            ) : null}

            {!isLoading && !isError && filteredRows.length === 0 ? (
              <div className="rh-empty">
                <h3>Không có yêu cầu phù hợp</h3>
                <p>Hãy thử bỏ bớt bộ lọc hoặc tìm bằng mã yêu cầu khác.</p>
              </div>
            ) : null}

            {!isLoading && !isError && filteredRows.length > 0 ? (
              <>
                <RequestHistoryTable
                  rows={pagedRows}
                  onOpenDetail={(id) => navigate(`/relief-request/history/${id}${currentSearch.toString() ? `?${currentSearch.toString()}` : ''}`)}
                />
                <RequestHistoryPagination
                  page={safePage}
                  totalPages={totalPages}
                  onPrev={() => setPage((current) => Math.max(1, current - 1))}
                  onNext={() => setPage((current) => Math.min(totalPages, current + 1))}
                />
              </>
            ) : null}
          </section>
        </div>
      </main>
      <Footer />
    </div>
  )
}

