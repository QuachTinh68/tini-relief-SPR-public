import { memo, useEffect, useMemo, useRef, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'

import { createCampaignDonationLedgerEventSource, fetchCampaignDonationLedger } from '../api/campaignDonationLedgerApi'
import { queryKeys } from '../../common/queryKeys'

const TAB_ITEMS = [
  { key: 'story', label: 'Câu chuyện' },
  { key: 'updates', label: 'Hoạt động' },
  { key: 'donors', label: 'Ủng hộ' },
]

function formatKindLabel(kind) {
  const k = String(kind || '').toUpperCase()
  if (k === 'CASH') return 'Tiền mặt'
  if (k === 'ITEM') return 'Hiện vật'
  if (k === 'ASSET') return 'Phương tiện'
  if (k === 'SERVICE') return 'Dịch vụ'
  if (k === 'HUMAN') return 'Nhân lực'
  return k || 'Khác'
}

function formatContributionValue(row) {
  const pledgedQty = row?.pledgedQty ?? row?.firstPledgedQty
  const pledgedUnit = row?.pledgedUnit ?? row?.firstUnit
  const pledgedAmount = row?.pledgedAmount ?? row?.firstPledgedAmount
  const kind = String(row?.kind || '').toUpperCase()
  if (kind === 'CASH') {
    const amount = Number(row?.displayCash ?? row?.verifiedCash ?? 0)
    return amount > 0 ? `${new Intl.NumberFormat('vi-VN').format(amount)}đ` : '—'
  }

  const hasQty = pledgedQty !== undefined && pledgedQty !== null && pledgedQty !== ''
  const qty = Number(pledgedQty || 0)
  const unit = String(pledgedUnit || '').trim()
  if (hasQty && Number.isFinite(qty)) return `${new Intl.NumberFormat('vi-VN').format(qty)} ${unit}`.trim()

  const amount = Number(pledgedAmount || 0)
  if (amount > 0) return `${new Intl.NumberFormat('vi-VN').format(amount)}đ`

  return '—'
}

/** Khớp enum dong_gop.status từ backend */
function formatDonationWorkflowStatus(code) {
  const s = String(code || '').toUpperCase()
  switch (s) {
    case 'CONFIRMED':
      return 'Đã nhận'
    case 'RECEIVED_PENDING_CONFIRM':
      return 'Đang gửi'
    case 'SCHEDULED':
      return 'Đang gửi'
    case 'PLEDGED':
      return 'Đăng ký'
    case 'PAID_PENDING_CONFIRM':
      return 'Chờ xác nhận thanh toán'
    case 'NEED_MORE_INFO':
      return 'Cần bổ sung thông tin'
    case 'REJECTED':
      return 'Đã từ chối'
    case 'CANCELLED':
      return 'Đã hủy'
    default:
      return ''
  }
}

function formatStatus(row) {
  const kind = String(row?.kind || '').toUpperCase()
  const donationStatus = String(row?.donationStatus || '').toUpperCase()

  if (donationStatus === 'REJECTED') return 'Đã từ chối'
  if (donationStatus === 'CANCELLED') return 'Đã hủy'

  if (kind === 'CASH') {
    const pay = String(row?.cashPaymentStatus || '').toUpperCase()
    if (pay === 'VERIFIED') return 'Đã nhận tiền'
    if (pay === 'PENDING') return 'Chờ chuyển khoản'
    const fallback = formatDonationWorkflowStatus(donationStatus)
    return fallback || pay || 'Đang xử lý'
  }

  const label = formatDonationWorkflowStatus(donationStatus)
  return label || 'Đang xử lý'
}

function CampaignActivityTabs({
  storyParagraphs = [],
  updates = [],
  donors = [],
  campaignId,
  needs = [],
  refreshKey = 0,
}) {
  const [activeTab, setActiveTab] = useState('story')
  const [expandedStory, setExpandedStory] = useState(false)
  const [donorQuery, setDonorQuery] = useState('')
  const [filterKind, setFilterKind] = useState('ALL')
  const [page, setPage] = useState(1)
  const queryClient = useQueryClient()
  const ledgerStreamGenRef = useRef(0)

  const PAGE_SIZE = 10

  const availableKinds = useMemo(() => {
    const safe = Array.isArray(needs) ? needs : []
    const hasCash = safe.some((n) => n?.kind === 'CASH')
    const hasAsset = safe.some((n) => n?.kind === 'ASSET')
    const hasItem = safe.some((n) => n?.kind && n.kind !== 'CASH' && n.kind !== 'ASSET')
    return { hasCash, hasItem, hasAsset }
  }, [needs])

  const ledgerQueryKey = useMemo(
    () => queryKeys.campaignLedger(campaignId, donorQuery, filterKind, refreshKey),
    [campaignId, donorQuery, filterKind, refreshKey],
  )
  const {
    data: ledgerRows = [],
    isFetching: ledgerLoading,
  } = useQuery({
    queryKey: ledgerQueryKey,
    enabled: activeTab === 'donors' && Boolean(campaignId),
    queryFn: () =>
      fetchCampaignDonationLedger(campaignId, {
        q: donorQuery,
        kind: filterKind === 'ALL' ? undefined : filterKind,
      }),
  })

  useEffect(() => {
    if (activeTab !== 'donors') return
    if (!campaignId) return

    ledgerStreamGenRef.current += 1
    const streamGen = ledgerStreamGenRef.current
    const cacheKey = ledgerQueryKey

    let closed = false
    const source = createCampaignDonationLedgerEventSource(
      campaignId,
      {
        q: donorQuery,
        kind: filterKind === 'ALL' ? undefined : filterKind,
      },
      {
        onData: (rows) => {
          if (closed || streamGen !== ledgerStreamGenRef.current) return
          queryClient.setQueryData(cacheKey, Array.isArray(rows) ? rows : [])
        },
        onError: () => {
          if (closed) return
        },
      },
    )

    return () => {
      closed = true
      source.close()
    }
  }, [activeTab, campaignId, donorQuery, filterKind, refreshKey, queryClient, ledgerQueryKey])

  useEffect(() => {
    setPage(1)
  }, [donorQuery, filterKind])

  const sortedLedgerRows = useMemo(() => {
    const kindFilter =
      filterKind === 'ALL' || !filterKind ? null : String(filterKind).toUpperCase()

    let rows = Array.isArray(ledgerRows) ? [...ledgerRows] : []
    if (kindFilter) {
      rows = rows.filter((row) => String(row?.kind || '').toUpperCase() === kindFilter)
    }

    rows = rows.filter((row) => {
      const kind = String(row?.kind || '').toUpperCase()
      const donationStatus = String(row?.donationStatus || '').toUpperCase()
      if (donationStatus === 'REJECTED' || donationStatus === 'CANCELLED') return false
      if (kind === 'CASH') return true
      const qty = Number(row?.pledgedQty ?? row?.firstPledgedQty ?? 0)
      return Number.isFinite(qty) && qty > 0
    })

    const toTime = (row) => {
      const raw = row?.cashPaidAt || row?.createdAt
      if (!raw) return 0
      const t = new Date(raw).getTime()
      return Number.isFinite(t) ? t : 0
    }

    return rows.sort((a, b) => toTime(b) - toTime(a))
  }, [ledgerRows, filterKind])

  const totalPages = Math.max(1, Math.ceil(sortedLedgerRows.length / PAGE_SIZE))
  const pagedRows = sortedLedgerRows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  return (
    <section className="cd-tabs-card" id="blog">
      <div className="cd-tabs-header">
        {TAB_ITEMS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            className={`cd-tab-btn ${activeTab === tab.key ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.key)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="cd-tabs-body">
        {activeTab === 'story' ? (
          <div>
            <div className={`cd-story-text ${expandedStory ? '' : 'collapsed'}`}>
              {storyParagraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
            <button
              type="button"
              className="cd-see-more"
              onClick={() => setExpandedStory((current) => !current)}
            >
              {expandedStory ? 'Thu gọn' : 'Xem thêm'}
            </button>
          </div>
        ) : null}

        {activeTab === 'updates' ? (
          <div className="cd-list">
            {updates.length === 0 ? (
              <p className="cd-list-empty">Chưa có cập nhật hoạt động.</p>
            ) : null}
            {updates.map((item, idx) => (
              <div className="cd-list-item" key={item.id ?? `update-${idx}`}>
                <strong>{item.title}</strong>
                <small>{item.meta}</small>
              </div>
            ))}
          </div>
        ) : null}

        {activeTab === 'donors' ? (
          <div>
            <div className="cd-donor-tools">
              <select
                className="cd-donor-select"
                value={filterKind}
                onChange={(e) => setFilterKind(e.target.value)}
              >
                <option value="ALL">Tất cả hình thức</option>
                {availableKinds.hasCash ? <option value="CASH">Tiền mặt</option> : null}
                {availableKinds.hasItem ? <option value="ITEM">Hiện vật</option> : null}
                {availableKinds.hasAsset ? <option value="ASSET">Phương tiện</option> : null}
              </select>

              <div className="cd-donor-search">
                <span className="cd-donor-search__icon">⌕</span>
                <input
                  type="text"
                  placeholder="Tìm kiếm người ủng hộ"
                  value={donorQuery}
                  onChange={(e) => setDonorQuery(e.target.value)}
                />
              </div>
            </div>

            <h3 className="cd-donor-title">Danh sách ủng hộ</h3>

            {ledgerLoading ? <p className="cd-list-empty">Đang tải…</p> : null}

            {!ledgerLoading && sortedLedgerRows.length === 0 ? (
              <p className="cd-list-empty">Chưa có thông tin đóng góp gần đây.</p>
            ) : (
              <div className="cd-donor-table">
                <div className="cd-donor-row cd-donor-row--head">
                  <div>Người ủng hộ</div>
                  <div>Hạng mục</div>
                  <div>Số lượng/Giá trị</div>
                  <div>Trạng thái</div>
                  <div>Thời gian</div>
                </div>
                {pagedRows.map((r, idx) => {
                  const isCash = String(r.kind || '').toUpperCase() === 'CASH'
                  const verified = isCash && String(r.cashPaymentStatus || '').toUpperCase() === 'VERIFIED'
                  const timeRaw = verified && r.cashPaidAt ? r.cashPaidAt : r.createdAt
                  const rowKey = `${r.donationId ?? 'd'}:${r.needId ?? r.firstNeedId ?? idx}:${idx}`
                  return (
                    <div className="cd-donor-row" key={rowKey}>
                      <div className="cd-donor-name">
                        <div className="cd-donor-name__main">{r.donorName || 'Người ủng hộ'}</div>
                        <div className="cd-donor-name__sub">{formatKindLabel(r.kind) || '—'}</div>
                      </div>
                      <div>{r.needLabel || '—'}</div>
                      <div className="cd-donor-amount">
                        {formatContributionValue(r)}
                      </div>
                      <div className="cd-donor-status">
                        {formatStatus(r)}
                      </div>
                      <div className="cd-donor-time">
                        {timeRaw ? new Date(timeRaw).toLocaleString('vi-VN') : '—'}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}

            {sortedLedgerRows.length > PAGE_SIZE ? (
              <div className="cd-donor-pagination">
                <button
                  type="button"
                  disabled={page === 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Trước
                </button>
                <span>
                  Trang {page}/{totalPages}
                </span>
                <button
                  type="button"
                  disabled={page === totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  Sau
                </button>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </section>
  )
}

export default memo(CampaignActivityTabs)
