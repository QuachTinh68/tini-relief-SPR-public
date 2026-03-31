import AidCard from '../shared/AidCard'
import StatusTable from '../widgets/StatusTable'

const COLUMNS = [
  {
    key: 'rank',
    header: 'Hạng',
    render: (value) => {
      const rank = Number(value || 0)
      const tierClass = rank <= 3 ? `ad-rank-${rank}` : ''
      return <span className={['ad-rank', tierClass].filter(Boolean).join(' ')}>{value}</span>
    },
  },
  { key: 'donor', header: 'Người ủng hộ' },
  { key: 'type', header: 'Loại đóng góp chính', render: (value) => <span className="ad-donor-type">{value}</span> },
  { key: 'turns', header: 'Số lượt' },
  { key: 'totalValue', header: 'Tổng giá trị', render: (value) => <strong>{new Intl.NumberFormat('vi-VN').format(Number(value || 0))}đ</strong> },
  { key: 'latest', header: 'Lần gần nhất' },
  { key: 'detail', header: 'Chi tiết', render: (value) => <span className="ad-donor-detail">{value}</span> },
  {
    key: 'action',
    header: '',
    render: (_, row) => (
      <button type="button" className="ad-profile-btn" aria-label={`Xem hồ sơ ${row?.donor || ''}`}>
        Xem hồ sơ
      </button>
    ),
  },
]

export default function TopDonorsSection({ items = [] }) {
  const rows = items.map((row) => ({
    ...row,
    detail: `${Number(row?.turns || 0)} lượt đóng góp`,
    action: 'view-profile',
  }))

  return (
    <AidCard title="Top người ủng hộ" subtitle="Theo tổng giá trị quy đổi" className="ad-col-12">
      <StatusTable columns={COLUMNS} rows={rows} />
    </AidCard>
  )
}

