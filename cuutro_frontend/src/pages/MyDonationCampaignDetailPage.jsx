import { useEffect, useMemo, useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Link, useParams } from 'react-router-dom'

import FloatingNavbar from '../components/shared/FloatingNavbar'
import logo from '../assets/images/logos/logo.png'
import { resolveClientErrorMessage } from '../features/common/utils/apiError'
import { queryKeys } from '../features/common/queryKeys'
import { confirmMyDonationItemSent } from '../features/donations/api/donationApi'
import { buildMyDonationsViewModel, formatDateTime, formatMoney } from '../features/my-donations/utils/myDonationsMapper'
import { useMyDonationsQuery } from '../features/donations/hooks/useMyDonationsQuery'
import '../features/my-donations/styles/myDonations.css'
import '../features/my-donations/styles/myDonationCampaignDetail.css'

function getTypeIconClass(type) {
  if (type === 'asset') return 'fa-solid fa-ship'
  if (type === 'money') return 'fa-solid fa-sack-dollar'
  return 'fa-solid fa-box-open'
}

function getStatusChip(status) {
  if (status === 'delivered') return { label: 'Đã nhận đủ', className: 'success', icon: 'fa-solid fa-circle-check' }
  if (status === 'shipping') return { label: 'Đang gửi', className: 'gray', icon: 'fa-solid fa-truck' }
  if (status === 'approved') return { label: 'Đã duyệt', className: 'gray', icon: 'fa-solid fa-circle-check' }
  if (status === 'registered') return { label: 'Đã đăng ký', className: 'gray', icon: 'fa-solid fa-file-circle-plus' }
  if (status === 'cancelled') return { label: 'Đã hủy / lỗi', className: 'danger', icon: 'fa-solid fa-triangle-exclamation' }
  return { label: 'Đang xử lý', className: 'gray', icon: 'fa-solid fa-person-walking' }
}

function getStepper(type, status) {
  const itemSteps = [
    { label: 'Đã đăng ký', icon: 'fa-solid fa-file-circle-plus' },
    { label: 'Đã duyệt', icon: 'fa-solid fa-circle-check' },
    { label: 'Đang gửi', icon: 'fa-solid fa-truck' },
    { label: 'Đã nhận', icon: 'fa-solid fa-box-open' },
  ]
  const assetSteps = [
    { label: 'Đã đăng ký', icon: 'fa-solid fa-file-circle-plus' },
    { label: 'Đã duyệt', icon: 'fa-solid fa-circle-check' },
    { label: 'Đang gửi', icon: 'fa-solid fa-truck' },
    { label: 'Đã nhận', icon: 'fa-solid fa-box-open' },
  ]
  const steps = type === 'asset' ? assetSteps : itemSteps

  let current = 0
  if (status === 'approved') current = 1
  if (status === 'shipping') current = 2
  if (status === 'delivered') current = 3
  if (status === 'cancelled') current = 0

  return { steps, current, isCancelled: status === 'cancelled' }
}

function normalizeSearchText(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function matchesRelativeQuery(entry, rawQuery) {
  const normalizedQuery = normalizeSearchText(rawQuery)
  if (!normalizedQuery) return true

  const donationCode = String(entry.donationId || '').slice(0, 8).toUpperCase()
  const haystack = normalizeSearchText([
    entry.title,
    entry.quantityText,
    entry.message,
    donationCode,
    entry.rawItem?.unit,
    entry.type,
  ].join(' '))

  if (!haystack) return false
  const compactHaystack = haystack.replace(/\s+/g, '')
  const tokens = normalizedQuery.split(' ').filter(Boolean)
  return tokens.every((token) => haystack.includes(token) || compactHaystack.includes(token))
}

function ProgressCard({ entry, onConfirmSent, confirmingItemId }) {
  const chip = getStatusChip(entry.status)
  const { steps, current, isCancelled } = getStepper(entry.type, entry.status)
  const donationCode = String(entry.donationId || '').slice(0, 8).toUpperCase()
  const expectedReturn = entry?.rawItem?.expectedReturnDate
  const metaList = entry.type === 'asset'
    ? [
        { k: 'Ngày ủng hộ', v: formatDateTime(entry.createdAt) },
        { k: 'Giá trị ước tính', v: formatMoney(entry.amountValue) },
        { k: 'Bàn giao / cập nhật', v: formatDateTime(entry.createdAt) },
        { k: 'Dự kiến hoàn trả', v: expectedReturn ? formatDateTime(expectedReturn) : '—' },
        { k: 'Mã ủng hộ', v: donationCode || '—' },
      ]
    : [
        { k: 'Ngày ủng hộ', v: formatDateTime(entry.createdAt) },
        { k: 'Số lượng đăng ký', v: entry.quantityText || '—' },
        { k: 'Mã ủng hộ', v: donationCode || '—' },
      ]

  return (
    <article className="mdp-asset-card">
      <div className="mdp-head">
        <div className="mdp-title">
          <i className={getTypeIconClass(entry.type)} aria-hidden />
          <span>{entry.title}</span>
        </div>
        <span className={`mdp-chip ${chip.className}`}>
          <i className={chip.icon} aria-hidden />
          <span>{chip.label}</span>
        </span>
      </div>

      <div className="mdp-meta">
        {metaList.map((m) => (
          <div key={`${entry.entryId}-${m.k}`}>
            {m.k}: <strong>{m.v}</strong>
          </div>
        ))}
      </div>

      <ul className="mdp-stepper">
        {steps.map((step, index) => {
          let state = 'pending'
          if (!isCancelled) {
            if (index < current) state = 'done'
            if (index === current) state = entry.status === 'delivered' ? 'done' : 'current'
            if (entry.status === 'delivered' && index <= current) state = 'done'
          }
          return (
            <li key={`${entry.entryId}-step-${step.label}`} className={state}>
              <i className={`mdp-step-icon ${step.icon}`} aria-hidden />
              {step.label}
            </li>
          )
        })}
      </ul>

      {entry.type !== 'money' && entry.status === 'approved' ? (
        <div className="mdp-actions">
          <button
            type="button"
            className="mdp-btn primary"
            onClick={() => onConfirmSent(entry)}
            disabled={Boolean(
              confirmingItemId && String(confirmingItemId) === String(entry.rawItem?.donationItemId || ''),
            )}
          >
            <i className="fa-solid fa-truck" aria-hidden />
            <span>Xác nhận gửi</span>
          </button>
        </div>
      ) : null}

      {entry.message ? (
        <div className="mdp-hint">Ghi chú: {entry.message}</div>
      ) : null}
    </article>
  )
}

export default function MyDonationCampaignDetailPage() {
  const PAGE_SIZE = 5
  const { campaignId } = useParams()
  const queryClient = useQueryClient()
  const [query, setQuery] = useState('')
  const [timeRange, setTimeRange] = useState('all')
  const [page, setPage] = useState(1)
  const {
    data: rows = [],
    isPending: loading,
    isError,
    error,
  } = useMyDonationsQuery()

  const confirmSentMutation = useMutation({
    mutationFn: ({ donationId, donationItemId }) =>
      confirmMyDonationItemSent(donationId, donationItemId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.myDonations() })
    },
  })

  const campaign = useMemo(() => {
    const vm = buildMyDonationsViewModel(rows, {
      tab: 'campaign',
      query: '',
      status: 'all',
      timeRange: 'all',
      sortBy: 'newest',
    })
    return vm.campaigns.find((c) => String(c.campaignId) === String(campaignId)) || null
  }, [rows, campaignId])

  const detailEntries = useMemo(() => {
    if (!campaign) return []
    const nonMoney = campaign.entries.filter((e) => e.type !== 'money')
    return nonMoney.length ? nonMoney : campaign.entries
  }, [campaign])

  const filteredEntries = useMemo(() => {
    const now = Date.now()

    return detailEntries.filter((entry) => {
      if (!matchesRelativeQuery(entry, query)) return false

      if (timeRange === 'all') return true
      const ts = new Date(entry.createdAt || 0).getTime()
      if (!Number.isFinite(ts)) return false
      if (timeRange === '7d') return ts >= now - 7 * 24 * 60 * 60 * 1000
      if (timeRange === '30d') return ts >= now - 30 * 24 * 60 * 60 * 1000
      if (timeRange === 'year') {
        const start = new Date()
        start.setMonth(0, 1)
        start.setHours(0, 0, 0, 0)
        return ts >= start.getTime()
      }
      return true
    })
  }, [detailEntries, query, timeRange])

  const totalPages = useMemo(
    () => Math.max(1, Math.ceil((filteredEntries.length || 0) / PAGE_SIZE)),
    [filteredEntries.length],
  )

  const pagedEntries = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE
    return filteredEntries.slice(start, start + PAGE_SIZE)
  }, [filteredEntries, page])

  useEffect(() => {
    setPage(1)
  }, [query, timeRange, campaignId])

  useEffect(() => {
    setPage((prev) => Math.min(prev, totalPages))
  }, [totalPages])

  const siblingCampaign = useMemo(() => {
    const vm = buildMyDonationsViewModel(rows, {
      tab: 'campaign',
      query: '',
      status: 'all',
      timeRange: 'all',
      sortBy: 'newest',
    })
    return vm.campaigns.find((c) => String(c.campaignId) !== String(campaignId)) || null
  }, [rows, campaignId])

  return (
    <div className="cd-page">
      <FloatingNavbar brandLabel="TiNi Relief" brandLogoSrc={logo} />
      <main className="cd-main mdp-main">
        <section className="md-page mdp-page">
          <div className="mdp-container">
            <div className="mdp-crumb">
              <Link to="/my-donations">Ủng hộ của tôi</Link>
              <i className="fa-solid fa-chevron-right" aria-hidden />
              <span>Tiến độ mặt hàng</span>
            </div>

            {loading ? <div className="md-empty">Đang tải…</div> : null}
            {!loading && isError ? <div style={{ color: '#c81e1e' }}>{resolveClientErrorMessage(error, 'Không thể tải chi tiết chiến dịch ủng hộ.')}</div> : null}
            {!loading && !isError && !campaign ? <div className="md-empty">Không tìm thấy chiến dịch hoặc bạn chưa ủng hộ chiến dịch này.</div> : null}

            {!loading && !isError && campaign ? (
              <>
                <section className="mdp-hero">
                  <h1>{campaign.campaignName || 'Chiến dịch ủng hộ'}</h1>
                  <p>Tiến độ được theo dõi riêng cho từng tài sản / mặt hàng đã đăng ký hỗ trợ.</p>
                </section>

                <section className="mdp-tools">
                  <div className="mdp-time-filter">
                    <i className="fa-regular fa-clock" aria-hidden />
                    <select value={timeRange} onChange={(e) => setTimeRange(e.target.value)}>
                      <option value="all">Toàn thời gian</option>
                      <option value="7d">7 ngày gần đây</option>
                      <option value="30d">30 ngày gần đây</option>
                      <option value="year">Từ đầu năm</option>
                    </select>
                  </div>
                  <div className="mdp-search">
                    <i className="fa-solid fa-magnifying-glass" aria-hidden />
                    <input
                      type="text"
                      placeholder="Tìm theo hạng mục / mã ủng hộ / ghi chú"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                    />
                  </div>
                </section>

                {pagedEntries.map((entry) => (
                  <ProgressCard
                    key={entry.entryId}
                    entry={entry}
                    onConfirmSent={(ent) => {
                      const donationItemId = ent?.rawItem?.donationItemId
                      const donationId = ent?.donationId
                      if (!donationId || !donationItemId || confirmSentMutation.isPending) return
                      confirmSentMutation.mutate({ donationId, donationItemId })
                    }}
                    confirmingItemId={confirmSentMutation.isPending ? confirmSentMutation.variables?.donationItemId : null}
                  />
                ))}
                {filteredEntries.length === 0 ? <div className="md-empty">Không có bản ghi phù hợp với bộ lọc.</div> : null}
                {filteredEntries.length > PAGE_SIZE ? (
                  <div className="mdp-pagination">
                    <button
                      type="button"
                      className="mdp-btn"
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={page <= 1}
                    >
                      Trước
                    </button>
                    <span>Trang {page}/{totalPages}</span>
                    <button
                      type="button"
                      className="mdp-btn"
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      disabled={page >= totalPages}
                    >
                      Sau
                    </button>
                  </div>
                ) : null}

                <div className="mdp-actions">
                  {siblingCampaign ? (
                    <Link to={`/my-donations/campaigns/${siblingCampaign.campaignId}`} className="mdp-btn">
                      <i className="fa-solid fa-arrow-right-arrow-left" aria-hidden />
                      <span>Xem chiến dịch khác</span>
                    </Link>
                  ) : null}
                  <Link to="/my-donations" className="mdp-btn primary">
                    <i className="fa-solid fa-house" aria-hidden />
                    <span>Về dashboard</span>
                  </Link>
                </div>
              </>
            ) : null}
          </div>
        </section>
      </main>
    </div>
  )
}

