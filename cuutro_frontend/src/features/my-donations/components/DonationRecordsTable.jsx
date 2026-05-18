import { Link } from 'react-router-dom'
import { formatDateTime, formatMoney, formatDonationDisplayCode, statusToBadge } from '../utils/myDonationsMapper'
import '../styles/donationCodeDisplay.css'

export default function DonationRecordsTable({ entries = [] }) {
  if (!entries.length) {
    return <div className="md-empty">Không có dữ liệu phù hợp với bộ lọc.</div>
  }

  return (
    <table className="md-table md-table-records">
      <thead>
        <tr>
          <th>Mã ủng hộ</th>
          <th>Tên chiến dịch</th>
          <th>Hạng mục</th>
          <th>Loại</th>
          <th>Giá trị</th>
          <th>Thời gian</th>
          <th>Trạng thái</th>
          <th>Thao tác</th>
        </tr>
      </thead>
      <tbody>
        {entries.map((entry) => {
          const badge = statusToBadge(entry.status)
          return (
            <tr key={entry.entryId}>
              <td className="md-donation-code">{formatDonationDisplayCode(entry.donationId)}</td>
              <td>{entry.campaignName || 'Chiến dịch'}</td>
              <td>{entry.title}</td>
              <td>{entry.subtype}</td>
              <td>{entry.type === 'money' ? formatMoney(entry.amountValue) : entry.quantityText}</td>
              <td>{formatDateTime(entry.createdAt)}</td>
              <td><span className={`md-chip ${badge.className}`}>{badge.label}</span></td>
              <td>
                <div className="md-entry-actions">
                  <Link
                    to={`/my-donations/campaigns/${entry.campaignId}`}
                    className="md-btn icon-only"
                    title="Xem chi tiết"
                    aria-label="Xem chi tiết"
                  >
                    <i className="fa-solid fa-eye" aria-hidden />
                  </Link>
                </div>
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}

