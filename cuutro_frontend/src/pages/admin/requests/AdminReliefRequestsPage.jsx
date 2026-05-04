import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'

import { fetchAdminReliefRequests } from '../../../features/admin/requests/api/adminReliefRequestsApi'
import Pagination from '../../../features/admin/common/components/Pagination'
import PanelHeader from '../../../features/admin/common/components/PanelHeader'
import StatCard from '../../../features/admin/common/components/StatCard'
import AdminReliefRequestFilters from '../../../features/admin/requests/components/AdminReliefRequestFilters'
import AdminReliefRequestTable from '../../../features/admin/requests/components/AdminReliefRequestTable'
import { queryKeys } from '../../../features/common/queryKeys'
import '../../../features/admin/donations/styles/adminDonations.css'
import '../../../features/admin/requests/styles/adminReliefRequests.css'

const PAGE_SIZE = 8

export default function AdminReliefRequestsPage() {
  const navigate = useNavigate()

  const [searchText, setSearchText] = useState('')
  const [status, setStatus] = useState('ALL')
  const [severity, setSeverity] = useState('ALL')
  const [page, setPage] = useState(0)

  const listQuery = useQuery({
    queryKey: queryKeys.admin.requestsList({ status, severity, q: searchText, page, size: PAGE_SIZE }),
    queryFn: () => fetchAdminReliefRequests({ status, severity, q: searchText.trim(), page, size: PAGE_SIZE }),
    placeholderData: (prev) => prev,
    refetchInterval: 10000,
  })

  const total = Number(listQuery.data?.total || 0)
  const totalPages = useMemo(() => {
    const size = Number(listQuery.data?.size || PAGE_SIZE)
    return Math.max(1, Math.ceil(total / size))
  }, [listQuery.data?.size, total])

  const stats = listQuery.data?.stats || {}
  const items = listQuery.data?.items || []
  const showPagination = total > 0

  const clearFiltersAndSearch = () => {
    setSearchText('')
    setStatus('ALL')
    setSeverity('ALL')
    setPage(0)
  }

  if (listQuery.isPending) {
    return (
      <div className="app-shell">
        <main className="main-content">
          <div className="ad-empty-state">Đang tải danh sách yêu cầu cứu trợ…</div>
        </main>
      </div>
    )
  }

  if (listQuery.isError) {
    return (
      <div className="app-shell">
        <main className="main-content">
          <div className="ad-note-warning">{String(listQuery.error?.message || 'Không thể tải dữ liệu yêu cầu cứu trợ.')}</div>
        </main>
      </div>
    )
  }

  return (
    <div className="app-shell">
      <main className="main-content">
        <header className="topbar">
          <div>
            <h1>Quản lý yêu cầu cứu trợ</h1>
          </div>
          <div className="topbar-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => navigate('/admin/requests/create')}
            >
              Thêm yêu cầu
            </button>
          </div>
        </header>

        <section className="stats-grid">
          <StatCard
            className="stat-card accent-money"
            iconClassName="fa-solid fa-list-check"
            label="Tổng yêu cầu"
            value={stats.totalCount ?? 0}
          />
          <StatCard
            className="stat-card accent-yellow"
            iconClassName="fa-solid fa-inbox"
            label="Chờ tiếp nhận"
            value={stats.waitingCount ?? 0}
          />
          <StatCard
            className="stat-card accent-amber"
            iconClassName="fa-solid fa-file-circle-exclamation"
            label="Cần bổ sung"
            value={stats.needMoreCount ?? 0}
          />
          <StatCard
            className="stat-card accent-blue"
            iconClassName="fa-solid fa-magnifying-glass-location"
            label="Đang xác minh"
            value={stats.verifyingCount ?? 0}
          />
          <StatCard
            className="stat-card accent-green"
            iconClassName="fa-solid fa-circle-check"
            label="Đã xác minh"
            value={stats.verifiedCount ?? 0}
          />
        </section>

        <section className="panel">
          <PanelHeader title="Danh sách yêu cầu" />

          <AdminReliefRequestFilters
            searchText={searchText}
            status={status}
            severity={severity}
            onSearchTextChange={(next) => {
              setSearchText(next)
              setPage(0)
            }}
            onStatusChange={(next) => {
              setStatus(next)
              setPage(0)
            }}
            onSeverityChange={(next) => {
              setSeverity(next)
              setPage(0)
            }}
          />

          <AdminReliefRequestTable
            rows={items}
            onOpenDetail={(id) => navigate(`/admin/requests/${id}`)}
            appliedSearchQuery={searchText.trim()}
            onClearFilters={clearFiltersAndSearch}
          />

          {showPagination ? (
            <Pagination page={page} totalPages={totalPages} onPrev={() => setPage((v) => Math.max(0, v - 1))} onNext={() => setPage((v) => v + 1)} />
          ) : null}
        </section>
      </main>
    </div>
  )
}
