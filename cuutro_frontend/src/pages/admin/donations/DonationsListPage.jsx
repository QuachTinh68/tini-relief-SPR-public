import { useEffect, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate } from 'react-router-dom'

import {
  fetchAdminCashList,
  fetchAdminProcessList,
  updateAdminDonationStatus,
} from '../../../features/admin/donations/api/adminDonationsApi'
import { queryKeys } from '../../../features/common/queryKeys'

import '../../../features/admin/donations/styles/adminDonations.css'

const PROCESS_PAGE_SIZE = 5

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
  const queryClient = useQueryClient()
  const [tab, setTab] = useState('pending')
  const [kind, setKind] = useState('ALL')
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
  const processTotalPages = Math.max(1, Math.ceil((processData?.total || 0) / (processData?.size || PROCESS_PAGE_SIZE)))
  const cashTotalPages = Math.max(1, Math.ceil((cashData?.total || 0) / (cashData?.size || 8)))
  const pendingCount = Number(stats.pendingCount || 0)
  const shippingCount = Number(stats.shippingCount || 0)
  const doneCount = Number(stats.completedCount || 0)
  const rejectedCount = Number(stats.rejectedCount || 0)

  return (
    <div className="app-shell">
      <main className="main-content">
        <header className="topbar">
          <div>
            <h1>Quản lý đóng góp</h1>
          </div>
          <div className="topbar-actions">
            <button type="button" className="btn btn-light">Xuất dữ liệu</button>
            <button type="button" className="btn btn-primary" onClick={() => navigate('/admin?tab=coordination')}>Tạo tiếp nhận</button>
          </div>
        </header>

        <section className="stats-grid">
          <article className="stat-card accent-money">
            <div className="stat-label"><span className="stat-icon"><i className="fa-solid fa-sack-dollar" aria-hidden /></span>Tổng tiền hôm nay</div>
            <div className="stat-value">{formatMoney(stats.totalTodayAmount)}</div>
          </article>
          <article className="stat-card accent-yellow">
            <div className="stat-label"><span className="stat-icon"><i className="fa-solid fa-hourglass-half" aria-hidden /></span>Chờ xác nhận</div>
            <div className="stat-value">{pendingCount}</div>
          </article>
          <article className="stat-card accent-blue">
            <div className="stat-label"><span className="stat-icon"><i className="fa-solid fa-truck-fast" aria-hidden /></span>Đang vận chuyển</div>
            <div className="stat-value">{shippingCount}</div>
          </article>
          <article className="stat-card accent-green">
            <div className="stat-label"><span className="stat-icon"><i className="fa-solid fa-circle-check" aria-hidden /></span>Đã nhận / Hoàn thành</div>
            <div className="stat-value">{doneCount}</div>
          </article>
          <article className="stat-card accent-red">
            <div className="stat-label"><span className="stat-icon"><i className="fa-solid fa-circle-xmark" aria-hidden /></span>Từ chối / Đã hủy</div>
            <div className="stat-value">{rejectedCount}</div>
          </article>
        </section>

        <section className="layout-grid">
          <div className="left-col">
            <article className="panel">
              <div className="process-toolbar">
                <div className="tabs">
                  <button type="button" className={`tab ${tab === 'pending' ? 'active' : ''}`} onClick={() => { setTab('pending'); setProcessPage(0) }}>Chờ xác nhận ({pendingCount})</button>
                  <button type="button" className={`tab ${tab === 'shipping' ? 'active' : ''}`} onClick={() => { setTab('shipping'); setProcessPage(0) }}>Đang vận chuyển ({shippingCount})</button>
                  <button type="button" className={`tab ${tab === 'done' ? 'active' : ''}`} onClick={() => { setTab('done'); setProcessPage(0) }}>Đã nhận / Hoàn thành ({doneCount})</button>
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

              <div className="section-head">
                <h2>Danh sách xử lý</h2>
                <span className="pill">{processData?.total || 0} phiếu cần xử lý</span>
              </div>

              <div className="process-table">
                <div className="process-head">
                  <div>Phiếu đóng góp</div>
                  <div>Hạng mục</div>
                  <div>Số mục</div>
                  <div>Trạng thái</div>
                  <div>Thông tin bổ sung</div>
                  <div style={{ textAlign: 'right' }}>Thao tác</div>
                </div>

                {processRows.map((row) => (
                  <div className="process-row" key={row.donationId}>
                    <div className="cell-main">
                      <strong>{row.donorName} · {row.donationCode}</strong>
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
                ))}
              </div>
              <div className="adn-page-nav">
                <button className="mini-btn" type="button" disabled={processPage <= 0} onClick={() => setProcessPage((p) => Math.max(0, p - 1))}>Trước</button>
                <span>Trang {processPage + 1}/{processTotalPages}</span>
                <button className="mini-btn" type="button" disabled={processPage + 1 >= processTotalPages} onClick={() => setProcessPage((p) => p + 1)}>Sau</button>
              </div>
            </article>

            <article className="panel">
              <div className="section-head">
                <h2>Đóng góp tiền mặt</h2>
                <span className="pill soft">Đối soát tự động</span>
              </div>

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

                {cashRows.map((row) => (
                  <div className="cash-row" key={`${row.donationId}-${row.paidAt}`}>
                    <div className="cash-main">
                      <strong>{row.donorName} · {row.donationCode}</strong>
                      <div className="muted">Trạng thái: {statusLabel(row.paymentStatusCode)}</div>
                    </div>
                    <div className="cash-main">
                      <strong>{row.campaignName}</strong>
                      <div className="muted">{row.donationCode}</div>
                    </div>
                    <div className="cash-amount">{formatMoney(row.amount)}</div>
                    <div className="cash-time">{row.paidAt}</div>
                  </div>
                ))}
              </div>
              <div className="adn-page-nav">
                <button className="mini-btn" type="button" disabled={cashPage <= 0} onClick={() => setCashPage((p) => Math.max(0, p - 1))}>Trước</button>
                <span>Trang {cashPage + 1}/{cashTotalPages}</span>
                <button className="mini-btn" type="button" disabled={cashPage + 1 >= cashTotalPages} onClick={() => setCashPage((p) => p + 1)}>Sau</button>
              </div>
            </article>
          </div>
        </section>
      </main>
    </div>
  )
}
