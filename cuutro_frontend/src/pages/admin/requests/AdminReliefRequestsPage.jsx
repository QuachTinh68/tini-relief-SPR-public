import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import {
  deleteAdminReliefRequest,
  fetchAdminReliefRequests,
} from '../../../features/admin/requests/api/adminReliefRequestsApi'
import Pagination from '../../../features/admin/common/components/Pagination'
import PanelHeader from '../../../features/admin/common/components/PanelHeader'
import StatCard from '../../../features/admin/common/components/StatCard'
import AdminReliefRequestFilters from '../../../features/admin/requests/components/AdminReliefRequestFilters'
import AdminReliefRequestTable from '../../../features/admin/requests/components/AdminReliefRequestTable'
import { queryKeys } from '../../../features/common/queryKeys'
import '../../../features/admin/donations/styles/adminDonations.css'
import '../../../features/admin/requests/styles/adminReliefRequests.css'
import '../../../features/admin/requests/styles/adminRequestModule.css'

const PAGE_SIZE = 8

export default function AdminReliefRequestsPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const [searchText, setSearchText] = useState('')
  const [status, setStatus] = useState('ALL')
  const [severity, setSeverity] = useState('ALL')
  const [page, setPage] = useState(0)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleteError, setDeleteError] = useState('')

  const listQuery = useQuery({
    queryKey: queryKeys.admin.requestsList({ status, severity, q: searchText, page, size: PAGE_SIZE }),
    queryFn: () => fetchAdminReliefRequests({ status, severity, q: searchText.trim(), page, size: PAGE_SIZE }),
    placeholderData: (prev) => prev,
    refetchInterval: 10000,
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => deleteAdminReliefRequest(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['admin', 'requests'] })
      setDeleteTarget(null)
      setDeleteError('')
    },
    onError: (err) => {
      setDeleteError(String(err?.message || 'Không thể xóa yêu cầu. Vui lòng thử lại.'))
    },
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
            onDelete={(item) => {
              setDeleteError('')
              setDeleteTarget(item)
            }}
            appliedSearchQuery={searchText.trim()}
            onClearFilters={clearFiltersAndSearch}
          />

          {showPagination ? (
            <Pagination page={page} totalPages={totalPages} onPrev={() => setPage((v) => Math.max(0, v - 1))} onNext={() => setPage((v) => v + 1)} />
          ) : null}
        </section>

        {deleteTarget ? (
          <div
            className="arm-confirm-backdrop"
            role="presentation"
            onClick={() => {
              if (deleteMutation.isPending) return
              setDeleteTarget(null)
            }}
          >
            <div
              className="arm-confirm-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="arr-delete-title"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="arm-confirm-icon">
                <i className="fa-solid fa-triangle-exclamation" aria-hidden />
              </div>
              <h3 id="arr-delete-title">Xóa yêu cầu cứu trợ?</h3>
              <p>
                Hành động này sẽ xóa hoàn toàn yêu cầu{' '}
                <strong>{deleteTarget.code || deleteTarget.id}</strong> cùng tất cả nhu cầu sơ bộ,
                lịch sử xác minh, minh chứng đính kèm và lịch sử thao tác. Hành động không thể hoàn tác.
              </p>
              {deleteError ? <p className="arm-confirm-error">{deleteError}</p> : null}
              <div className="arm-confirm-actions">
                <button
                  type="button"
                  className="btn arm-confirm-cancel-btn"
                  disabled={deleteMutation.isPending}
                  onClick={() => setDeleteTarget(null)}
                >
                  Hủy
                </button>
                <button
                  type="button"
                  className="btn arm-confirm-delete-btn"
                  disabled={deleteMutation.isPending}
                  onClick={() => deleteMutation.mutate(deleteTarget.id)}
                >
                  {deleteMutation.isPending ? 'Đang xóa…' : 'Xóa vĩnh viễn'}
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </main>
    </div>
  )
}
