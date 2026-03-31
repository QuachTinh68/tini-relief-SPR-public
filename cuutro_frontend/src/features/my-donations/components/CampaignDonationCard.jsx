import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { formatDateTime, formatMoney, statusToBadge } from '../utils/myDonationsMapper'

function badgeClassFromCampaignStatus(statusText) {
  const s = String(statusText || '').toUpperCase()
  if (s === 'ACTIVE' || s === 'FUNDRAISING') return 'live'
  return 'pending'
}

export default function CampaignDonationCard({ campaign }) {
  const PAGE_SIZE = 3
  const [page, setPage] = useState(1)
  const badgeClass = badgeClassFromCampaignStatus(campaign.campaignStatus)
  const totalItems = campaign.entries.length
  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE))

  useEffect(() => {
    setPage(1)
  }, [campaign.campaignId, totalItems])

  useEffect(() => {
    if (page > totalPages) setPage(totalPages)
  }, [page, totalPages])

  const pageEntries = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE
    return campaign.entries.slice(start, start + PAGE_SIZE)
  }, [campaign.entries, page])

  return (
    <article className="md-campaign-card">
      <div className="md-campaign-head">
        <div className="md-campaign-main">
          <h3 className="md-campaign-name">{campaign.campaignName || 'Chiến dịch'}</h3>
          <div className="md-campaign-meta">
            Bắt đầu ủng hộ: {formatDateTime(campaign.firstAt)} · Tổng số lần ủng hộ: {campaign.totalDonations} · Lần gần nhất: {formatDateTime(campaign.latestAt)}
          </div>
        </div>
        <span className={`md-badge ${badgeClass}`}>
          {badgeClass === 'live' ? 'Đang diễn ra' : 'Đang xử lý'}
        </span>
      </div>

      <div className="md-campaign-stats">
        <div className="md-stat">
          <div className="k">Tổng giá trị</div>
          <div className="v">{formatMoney(campaign.totalValue)}</div>
        </div>
        <div className="md-stat">
          <div className="k">Tiền mặt</div>
          <div className="v">{formatMoney(campaign.cashValue)}</div>
        </div>
        <div className="md-stat">
          <div className="k">Hiện vật quy đổi</div>
          <div className="v">{formatMoney(campaign.itemValue)}</div>
        </div>
        <div className="md-stat">
          <div className="k">Số lượt</div>
          <div className="v">{campaign.totalDonations}</div>
        </div>
        <div className="md-stat">
          <div className="k">Đang xử lý</div>
          <div className="v">{campaign.processingCount}</div>
        </div>
      </div>

      <div className="md-table-wrap">
        <table className="md-table">
          <thead>
            <tr>
              <th>Hạng mục</th>
              <th>Loại đóng góp</th>
              <th>Số lượng / Giá trị</th>
              <th>Trạng thái</th>
            </tr>
          </thead>
          <tbody>
            {pageEntries.map((entry) => {
              const badge = statusToBadge(entry.status)
              return (
                <tr key={`${entry.entryId}-row`}>
                  <td><strong>{entry.title}</strong></td>
                  <td>{entry.subtype}</td>
                  <td>{entry.quantityText}</td>
                  <td><span className={`md-chip ${badge.className}`}>{badge.label}</span></td>
                </tr>
              )
            })}
          </tbody>
        </table>
        {totalItems > PAGE_SIZE ? (
          <div className="md-table-pagination">
            <button
              type="button"
              className="md-page-btn"
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              disabled={page === 1}
            >
              Trước
            </button>
            <div className="md-page-indicator">Trang {page}/{totalPages}</div>
            <button
              type="button"
              className="md-page-btn"
              onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
              disabled={page === totalPages}
            >
              Sau
            </button>
          </div>
        ) : null}
      </div>

      <div className="md-actions">
        <Link to={`/my-donations/campaigns/${campaign.campaignId}`} className="md-btn">Xem chi tiết chiến dịch</Link>
        <button type="button" className="md-btn">Xem minh chứng / biên nhận</button>
        <button type="button" className="md-btn primary">Ủng hộ tiếp</button>
      </div>
    </article>
  )
}

