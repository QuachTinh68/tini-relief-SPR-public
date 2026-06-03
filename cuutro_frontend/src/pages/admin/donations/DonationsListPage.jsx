import { useEffect, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'

import {
  fetchAdminCashList,
  fetchAdminProcessList,
  updateAdminDonationStatus,
} from '../../../features/admin/donations/api/adminDonationsApi'
import Pagination from '../../../features/admin/common/components/Pagination'
import PanelHeader from '../../../features/admin/common/components/PanelHeader'
import StatCard from '../../../features/admin/common/components/StatCard'
import AdminDonationsListEmptyState from '../../../features/admin/donations/components/AdminDonationsListEmptyState'
import AdminCreateReceiptView from '../../../features/admin/donations/components/AdminCreateReceiptView'
import { queryKeys } from '../../../features/common/queryKeys'

import { formatDonationDisplayCode } from '../../../features/my-donations/utils/myDonationsMapper'
import '../../../features/my-donations/styles/donationCodeDisplay.css'
import '../../../features/admin/donations/styles/adminDonations.css'

const PROCESS_PAGE_SIZE = 5
const PROCESS_TABS = new Set(['all', 'pending', 'shipping', 'done', 'rejected'])
const DONATION_KINDS = new Set(['ALL', 'ITEM', 'SERVICE', 'ASSET', 'CASH'])

function formatDateInput(value) {
  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function addDays(baseDate, delta) {
  const next = new Date(baseDate)
  next.setDate(next.getDate() + delta)
  return next
}

function useDebouncedValue(value, delayMs = 350) {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs)
    return () => clearTimeout(timer)
  }, [value, delayMs])

  return debounced
}

function formatMoney(v) {
  const n = Number(v || 0)
  return `${new Intl.NumberFormat('vi-VN').format(Math.round(Number.isFinite(n) ? n : 0))}đ`
}

function statusClass(code) {
  switch (code) {
    case 'PLEDGED':
    case 'NEED_MORE_INFO':
    case 'PAID_PENDING_CONFIRM':
      return 'status status-blue'
    case 'SCHEDULED':
    case 'RECEIVED_PENDING_CONFIRM':
      return 'status status-amber'
    case 'CONFIRMED':
      return 'status status-green'
    case 'REJECTED':
    case 'CANCELLED':
      return 'status status-red'
    default:
      return 'status status-purple'
  }
}

function statusLabel(code) {
  switch (code) {
    case 'PLEDGED': return 'Chờ duyệt'
    case 'NEED_MORE_INFO': return 'Cần bổ sung'
    case 'PAID_PENDING_CONFIRM': return 'Chờ xác nhận tiền'
    case 'SCHEDULED': return 'Đang gửi'
    case 'RECEIVED_PENDING_CONFIRM': return 'Đang tiếp nhận'
    case 'CONFIRMED': return 'Đã nhận'
    case 'REJECTED': return 'Từ chối'
    case 'CANCELLED': return 'Đã hủy'
    default: return code || '-'
  }
}

function canQuickApprove(statusCode) {
  return ['PLEDGED', 'NEED_MORE_INFO', 'PAID_PENDING_CONFIRM'].includes(String(statusCode || '').toUpperCase())
}

export default function DonationsListPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const queryClient = useQueryClient()
  const [tab, setTab] = useState(() => {
    const fromUrl = String(searchParams.get('processTab') || '').toLowerCase()
    return PROCESS_TABS.has(fromUrl) ? fromUrl : 'pending'
  })
  const [kind, setKind] = useState(() => {
    const fromUrl = String(searchParams.get('kind') || 'ALL').toUpperCase()
    return DONATION_KINDS.has(fromUrl) ? fromUrl : 'ALL'
  })
  const [createMode, setCreateMode] = useState(false)
  const [qProcess, setQProcess] = useState('')
  const [qCash, setQCash] = useState('')
  const [dateFrom, setDateFrom] = useState(() => formatDateInput(new Date()))
  const [dateTo, setDateTo] = useState(() => formatDateInput(new Date()))
  const [cashRange, setCashRange] = useState('today')
  const [processPage, setProcessPage] = useState(0)
  const [cashPage, setCashPage] = useState(0)
  const debouncedQProcess = useDebouncedValue(qProcess, 350)
  const debouncedQCash = useDebouncedValue(qCash, 350)

  function applyCashRange(nextRange) {
    const today = new Date()
    const to = formatDateInput(today)
    let from = ''

    if (nextRange === 'today') from = to
    if (nextRange === 'seven') from = formatDateInput(addDays(today, -6))
    if (nextRange === 'thirty') from = formatDateInput(addDays(today, -29))

    setCashRange(nextRange)
    setDateFrom(from)
    setDateTo(to)
    setCashPage(0)
  }

  const approveDonationMutation = useMutation({
    mutationFn: (donationId) => updateAdminDonationStatus(donationId, 'SCHEDULED'),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['admin', 'donations', 'process'] })
      await queryClient.invalidateQueries({ queryKey: ['admin', 'donations', 'detail'] })
      await queryClient.invalidateQueries({ queryKey: queryKeys.myDonations() })
    },
  })

  function approveDonationQuick(donationId) {
    if (!donationId || approveDonationMutation.isPending) return
    approveDonationMutation.mutate(donationId)
  }

  const {
    data: processData,
    isPending: isProcessPending,
    isError: isProcessError,
    error: processError,
  } = useQuery({
    queryKey: queryKeys.admin.donationsProcess({ tab, kind, qProcess: debouncedQProcess, processPage, size: PROCESS_PAGE_SIZE }),
    queryFn: () => fetchAdminProcessList({ tab, kind, q: debouncedQProcess, page: processPage, size: PROCESS_PAGE_SIZE }),
    placeholderData: (previousData) => previousData,
    refetchInterval: 10000,
  })
  const {
    data: cashData,
    isPending: isCashPending,
    isError: isCashError,
    error: cashError,
  } = useQuery({
    queryKey: queryKeys.admin.donationsCash({ qCash: debouncedQCash, dateFrom, dateTo, cashPage, size: 8 }),
    queryFn: () => fetchAdminCashList({ q: debouncedQCash, dateFrom, dateTo, page: cashPage, size: 8 }),
    placeholderData: (previousData) => previousData,
    refetchInterval: 10000,
  })

  if (isProcessPending || isCashPending) return <div className="ad-empty-state">Đang tải quản lý đóng góp...</div>
  if (isProcessError || isCashError) return <div className="ad-note-warning">{String(processError?.message || cashError?.message || 'Không tải được dữ liệu quản lý đóng góp.')}</div>

  const stats = processData?.stats || {}
  const processRows = processData?.items || []
  const cashStats = cashData?.stats || {}
  const cashRows = cashData?.items || []
  const processTotal = Number(processData?.total || 0)
  const cashTotal = Number(cashData?.total || 0)
  const processTotalPages = Math.max(1, Math.ceil(processTotal / (processData?.size || PROCESS_PAGE_SIZE)))
  const cashTotalPages = Math.max(1, Math.ceil(cashTotal / (cashData?.size || 8)))
  const showProcessPagination = processTotal > 0
  const showCashPagination = cashTotal > 0

  function clearProcessListFilters() {
    setQProcess('')
    setKind('ALL')
    setTab('all')
    setProcessPage(0)
  }

  function clearCashListFilters() {
    setQCash('')
    applyCashRange('today')
    setCashPage(0)
  }

  const processListNarrowed = Boolean(debouncedQProcess.trim()) || kind !== 'ALL'
  const cashListNarrowed = Boolean(debouncedQCash.trim()) || cashRange !== 'today'

  function refreshDonationsData() {
    void queryClient.invalidateQueries({ queryKey: ['admin', 'donations'] })
  }

  const pendingCount = Number(stats.pendingCount || 0)
  const shippingCount = Number(stats.shippingCount || 0)
  const doneCount = Number(stats.completedCount || 0)
  const rejectedCount = Number(stats.rejectedCount || 0)
  const allProcessCount = pendingCount + shippingCount + doneCount + rejectedCount

  if (createMode) {
    return (
      <div className="app-shell">
        <main className="main-content">
          <header className="topbar">
            <div>
              <h1>Quản lý đóng góp</h1>
            </div>
          </header>
          <AdminCreateReceiptView onBack={() => setCreateMode(false)} defaultCampaignId="" />
        </main>
      </div>
    )
  }

  return (
    <div className="app-shell">
      <main className="main-content">
        <header className="topbar">
          <div>
            <h1>Quản lý đóng góp</h1>
          </div>
          <div className="topbar-actions">
            <button type="button" className="btn btn-primary" onClick={() => setCreateMode(true)}>Tạo tiếp nhận</button>
          </div>
        </header>

        <section className="stats-grid">
          <StatCard
            className="stat-card accent-money"
            iconClassName="fa-solid fa-sack-dollar"
            label="Tổng tiền hôm nay"
            value={formatMoney(stats.totalTodayAmount)}
            autoFitValue
            valueFontMax={38}
            valueFontMin={16}
          />
          <StatCard className="stat-card accent-yellow" iconClassName="fa-solid fa-hourglass-half" label="Chờ xác nhận" value={pendingCount} />
          <StatCard className="stat-card accent-blue" iconClassName="fa-solid fa-truck-fast" label="Đang vận chuyển" value={shippingCount} />
          <StatCard className="stat-card accent-green" iconClassName="fa-solid fa-circle-check" label="Đã nhận" value={doneCount} />
          <StatCard className="stat-card accent-red" iconClassName="fa-solid fa-circle-xmark" label="Từ chối / Đã hủy" value={rejectedCount} />
        </section>

        <section className="layout-grid">
          <div className="left-col">
            <article className="panel">
              <div className="process-toolbar">
                <div className="tabs">
                  <button type="button" className={`tab ${tab === 'all' ? 'active' : ''}`} onClick={() => { setTab('all'); setProcessPage(0) }}>Tất cả ({allProcessCount})</button>
                  <button type="button" className={`tab ${tab === 'pending' ? 'active' : ''}`} onClick={() => { setTab('pending'); setProcessPage(0) }}>Chờ xác nhận ({pendingCount})</button>
                  <button type="button" className={`tab ${tab === 'shipping' ? 'active' : ''}`} onClick={() => { setTab('shipping'); setProcessPage(0) }}>Đang vận chuyển ({shippingCount})</button>
                  <button type="button" className={`tab ${tab === 'done' ? 'active' : ''}`} onClick={() => { setTab('done'); setProcessPage(0) }}>Đã nhận ({doneCount})</button>
                  <button type="button" className={`tab ${tab === 'rejected' ? 'active' : ''}`} onClick={() => { setTab('rejected'); setProcessPage(0) }}>Từ chối / Đã hủy ({rejectedCount})</button>
                </div>
                <div className="filters">
                  <select value={kind} onChange={(e) => { setKind(e.target.value); setProcessPage(0) }}>
                    <option value="ALL">Tất cả loại hỗ trợ</option>
                    <option value="ITEM">Hiện vật</option>
                    <option value="SERVICE">Phương tiện</option>
                    <option value="ASSET">Tài sản</option>
                    <option value="CASH">Tiền mặt</option>
                  </select>
                  <div className="search-box">
                    <span className="search-icon">⌕</span>
                    <input
                      type="text"
                      value={qProcess}
                      onChange={(e) => { setQProcess(e.target.value); setProcessPage(0) }}
                      placeholder="Tìm chiến dịch / mã đóng góp / người đóng góp..."
                    />
                  </div>
                </div>
              </div>

              <PanelHeader title="Danh sách xử lý" badgeText={`${processTotal} phiếu cần xử lý`} />

              <div className="process-table adn-donations-process">
                <div className="process-head">
                  <div>Mã ủng hộ</div>
                  <div>Phiếu đóng góp</div>
                  <div>Hạng mục</div>
                  <div>Số mục</div>
                  <div>Trạng thái</div>
                  <div>Thông tin bổ sung</div>
                  <div className="cell-actions-head">Thao tác</div>
                </div>

                {processRows.length === 0 ? (
                  <div className="adn-list-empty-host" role="status" aria-live="polite">
                    <AdminDonationsListEmptyState
                      variant={processListNarrowed ? 'filtered' : 'natural'}
                      title={processListNarrowed ? 'Không tìm thấy phiếu đóng góp phù hợp' : 'Chưa có đóng góp nào'}
                      description="Hiện tại không có đóng góp nào trong mục này."
                      appliedSearchQuery={debouncedQProcess}
                      onClearFilters={clearProcessListFilters}
                      onRefresh={refreshDonationsData}
                    />
                  </div>
                ) : (
                  processRows.map((row) => (
                    <div className="process-row" key={row.donationId}>
                      <div className="cell-code md-donation-code">
                        <strong>{formatDonationDisplayCode(row.donationId)}</strong>
                      </div>
                      <div className="cell-main">
                        <strong>{row.donorName}</strong>
                        <div className="cell-sub">{row.campaignName}</div>
                      </div>
                      <div className="cell-list">
                        {row.items?.slice(0, 3)?.map((it) => (
                          <div key={it.itemId}>{it.itemName} <span>{Math.round(Number(it.pledgedQty || 0))} {it.unit || ''}</span></div>
                        ))}
                      </div>
                      <div className="cell-center">{row.itemCount}</div>
                      <div><span className={statusClass(row.statusCode)}>{statusLabel(row.statusCode)}</span></div>
                      <div className="cell-time">
                        ĐK: {row.createdAt}<br />Loại: {row.supportKinds || '-'}<br />{row.note || 'Theo dõi điều phối'}
                      </div>
                      <div className="cell-actions">
                        <Link className="mini-btn" to={`/admin/donations/${row.donationId}`}>Xem</Link>
                        <button
                          className="mini-btn solid"
                          type="button"
                          onClick={() => approveDonationQuick(row.donationId)}
                          disabled={approveDonationMutation.isPending || !canQuickApprove(row.statusCode)}
                        >
                          Duyệt
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
              {showProcessPagination ? (
                <Pagination
                  page={processPage}
                  totalPages={processTotalPages}
                  onPrev={() => setProcessPage((p) => Math.max(0, p - 1))}
                  onNext={() => setProcessPage((p) => p + 1)}
                />
              ) : null}
            </article>

            <article className="panel">
              <PanelHeader title="Đóng góp tiền mặt" badgeText="Đối soát tự động" badgeClassName="pill soft" />

              <div className="money-grid">
                <div className="money-card kpi-count">
                  <div className="money-label">Số lượng giao dịch hôm nay</div>
                  <div className="money-value">{cashStats.todayTransactionCount || 0}</div>
                </div>
                <div className="money-card kpi-total">
                  <div className="money-label">7 ngày</div>
                  <div className="money-value">{formatMoney(cashStats.sevenDayAmount || 0)}</div>
                </div>
              </div>

              <div className="cash-tools">
                <div className="cash-tools-left">
                  <select value={cashRange} onChange={(e) => applyCashRange(e.target.value)}>
                    <option value="today">Lọc theo ngày: Hôm nay</option>
                    <option value="seven">7 ngày gần nhất</option>
                    <option value="thirty">30 ngày gần nhất</option>
                    <option value="custom">Tùy chỉnh theo ngày</option>
                  </select>
                  <div className="cash-date">
                    <span>Từ</span>
                    <input
                      type="date"
                      value={dateFrom}
                      onChange={(e) => {
                        setDateFrom(e.target.value)
                        setCashRange('custom')
                        setCashPage(0)
                      }}
                    />
                    <span>đến</span>
                    <input
                      type="date"
                      value={dateTo}
                      onChange={(e) => {
                        setDateTo(e.target.value)
                        setCashRange('custom')
                        setCashPage(0)
                      }}
                    />
                  </div>
                </div>
                <div className="cash-tools-right">
                  <div className="search-box">
                    <span className="search-icon">⌕</span>
                    <input type="text" value={qCash} onChange={(e) => { setQCash(e.target.value); setCashPage(0) }} placeholder="Tìm mã GD / người chuyển / mã CK..." />
                  </div>
                </div>
              </div>

              <div className="cash-table">
                <div className="cash-head">
                  <div>Giao dịch</div>
                  <div>Chiến dịch / Mã chuyển khoản</div>
                  <div>Số tiền</div>
                  <div>Thời gian</div>
                </div>

                {cashRows.length === 0 ? (
                  <div className="adn-list-empty-host" role="status" aria-live="polite">
                    <AdminDonationsListEmptyState
                      variant={cashListNarrowed ? 'filtered' : 'natural'}
                      title={cashListNarrowed ? 'Không tìm thấy giao dịch tiền mặt phù hợp' : 'Chưa có giao dịch tiền mặt'}
                      description="Hiện tại không có giao dịch nào trong mục này."
                      appliedSearchQuery={debouncedQCash}
                      onClearFilters={clearCashListFilters}
                      onRefresh={refreshDonationsData}
                    />
                  </div>
                ) : (
                  cashRows.map((row) => (
                    <div className="cash-row" key={`${row.donationId}-${row.paidAt}`}>
                      <div className="cash-main">
                        <strong>{row.donorName} · {row.donationCode}</strong>
                      </div>
                      <div className="cash-main">
                        <strong>{row.campaignName}</strong>
                        <div className="muted">{row.donationCode}</div>
                      </div>
                      <div className="cash-amount">{formatMoney(row.amount)}</div>
                      <div className="cash-time">{row.paidAt}</div>
                    </div>
                  ))
                )}
              </div>
              {showCashPagination ? (
                <Pagination
                  page={cashPage}
                  totalPages={cashTotalPages}
                  onPrev={() => setCashPage((p) => Math.max(0, p - 1))}
                  onNext={() => setCashPage((p) => p + 1)}
                />
              ) : null}
            </article>
          </div>
        </section>
      </main>
    </div>
  )
}
