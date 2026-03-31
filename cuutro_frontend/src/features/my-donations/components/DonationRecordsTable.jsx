import { Link } from 'react-router-dom'
import { formatDateTime, formatMoney, statusToBadge } from '../utils/myDonationsMapper'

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
              <td>{String(entry.donationId || '').slice(0, 8).toUpperCase()}</td>
              <td>{entry.campaignName || 'Chiến dịch'}</td>
              <td>{entry.title}</td>
              <td>{entry.subtype}</td>
              <td>{entry.type === 'money' ? formatMoney(entry.amountValue) : entry.quantityText}</td>
              <td>{formatDateTime(entry.createdAt)}</td>
              <td><span className={`md-chip ${badge.className}`}>{badge.label}</span></td>
              <td><Link to={`/my-donations/campaigns/${entry.campaignId}`} className="md-btn">Xem chi tiết</Link></td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}

