import { useCallback } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'

import VerificationRequestTable from '../../components/history/ui/volunteer-verification/VerificationRequestTable'
import { queryKeys } from '../common/queryKeys'
import { fetchVolunteerVerificationDetail } from './api/volunteerVerificationApi'
import { useVolunteerVerificationPage } from './hooks/useVolunteerVerificationPage'
import { VOLUNTEER_VERIFICATION_STATUS_FILTER_OPTIONS } from './utils/volunteerVerificationListFilters'
import './styles/volunteerVerification.css'

export default function VolunteerVerificationRequestsView() {
  const vm = useVolunteerVerificationPage()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const hasAnyAssigned = vm.rowsFromApiCount > 0
  const hasActiveFilters = Boolean(vm.search?.trim()) || vm.statusFilter !== 'ALL'
  const showEmpty = !vm.listQuery.isLoading && !vm.listQuery.isError && vm.rows.length === 0

  const openRequestDetail = useCallback(async (row) => {
    const id = row?.requestId
    if (!id) return
    try {
      const d = await queryClient.fetchQuery({
        queryKey: queryKeys.volunteer.verificationDetail(id),
        queryFn: () => fetchVolunteerVerificationDetail(id),
      })
      const needs = Array.isArray(d?.needs) ? d.needs : []
      if (needs.length === 1 && needs[0]?.id != null && needs[0]?.id !== '') {
        navigate(`/volunteer/verification/${id}/needs/${needs[0].id}`)
      } else {
        navigate(`/volunteer/verification/${id}`)
      }
    } catch {
      navigate(`/volunteer/verification/${id}`)
    }
  }, [navigate, queryClient])

  return (
    <section className="vvr-page">
      <header className="vvr-page-header">
        <h2>Yêu cầu cần xác minh</h2>
      </header>

      <div className="vvr-layout">
        <div className="vvr-table-wrap">
          <div className="vvr-list-head">
            <div className="vvr-list-head-row">
              <div>
                <h3>Danh sách được giao</h3>
              </div>
              <span className="vvr-status-pill">
                {vm.rows.length}
                {vm.statusFilter !== 'ALL' && vm.rowsFromApiCount !== vm.rows.length
                  ? ` / ${vm.rowsFromApiCount}`
                  : ''}{' '}
                yêu cầu
              </span>
            </div>
            <div className="vvr-list-head-controls">
              <div className="vvr-search">
                <i className="fa-solid fa-magnifying-glass" aria-hidden />
                <input
                  value={vm.search}
                  onChange={(e) => vm.setSearch(e.target.value)}
                  placeholder="Tìm theo tiêu đề hoặc địa chỉ..."
                  aria-label="Tìm yêu cầu"
                />
              </div>
              <select
                className="vvr-status-filter-select"
                value={vm.statusFilter}
                onChange={(e) => vm.setStatusFilter(e.target.value)}
                aria-label="Lọc theo trạng thái"
              >
                {VOLUNTEER_VERIFICATION_STATUS_FILTER_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {vm.listQuery.isLoading ? <div className="vvr-state">Đang tải danh sách...</div> : null}
          {vm.listQuery.isError ? (
            <div className="vvr-state error">Không tải được danh sách yêu cầu.</div>
          ) : null}

          {!vm.listQuery.isLoading && !vm.listQuery.isError ? (
            showEmpty ? (
              <div className="vvr-empty" role="status" aria-live="polite">
                <div className="vvr-empty-illus" aria-hidden>
                  <i className={hasAnyAssigned ? 'fa-solid fa-magnifying-glass' : 'fa-regular fa-face-smile'} />
                </div>
                <h4 className="vvr-empty-title">
                  {hasAnyAssigned
                    ? 'Không tìm thấy yêu cầu phù hợp.'
                    : 'Tuyệt vời, bạn không có yêu cầu nào đang tồn đọng!'}
                </h4>
                <p className="vvr-empty-desc">
                  {hasAnyAssigned
                    ? 'Vui lòng thử lại với từ khóa khác hoặc thay đổi bộ lọc trạng thái.'
                    : 'Khi có yêu cầu mới được Admin giao, danh sách sẽ tự cập nhật tại đây.'}
                </p>
                {hasAnyAssigned && hasActiveFilters ? (
                  <button
                    type="button"
                    className="vvr-btn light"
                    onClick={() => {
                      vm.setSearch('')
                      vm.setStatusFilter('ALL')
                    }}
                  >
                    <i className="fa-solid fa-filter-circle-xmark" aria-hidden />
                    Xóa bộ lọc
                  </button>
                ) : null}
              </div>
            ) : (
              <VerificationRequestTable rows={vm.rows} onOpenDetail={openRequestDetail} />
            )
          ) : null}
        </div>
      </div>
    </section>
  )
}
