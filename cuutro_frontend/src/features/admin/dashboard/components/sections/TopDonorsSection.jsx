import AidCard from '../shared/AidCard'
import StatusTable from '../widgets/StatusTable'

function thIcon(iconClass, label) {
  return (
    <span className="ad-th-with-icon">
      <i className={`fa-solid ${iconClass} fa-fw`} aria-hidden />
      {label}
    </span>
  )
}

function tdIcon(iconClass, node) {
  return (
    <span className="ad-td-with-icon">
      <i className={`fa-solid ${iconClass} fa-fw`} style={{ color: '#64748b', fontSize: 13 }} aria-hidden />
      {node}
    </span>
  )
}

const COLUMNS = [
  {
    key: 'rank',
    header: thIcon('fa-hashtag', 'Hạng'),
    render: (value) => {
      const rank = Number(value || 0)
      const tierClass = rank <= 3 ? `ad-rank-${rank}` : ''
      return <span className={['ad-rank', tierClass].filter(Boolean).join(' ')}>{value}</span>
    },
  },
  {
    key: 'donor',
    header: thIcon('fa-user', 'Người ủng hộ'),
    render: (value) => tdIcon('fa-circle-user', <span>{value}</span>),
  },
  {
    key: 'type',
    header: thIcon('fa-tags', 'Loại đóng góp chính'),
    render: (value) => tdIcon('fa-layer-group', <span className="ad-donor-type">{value}</span>),
  },
  {
    key: 'turns',
    header: thIcon('fa-list-ol', 'Số lượt'),
    render: (value) => tdIcon('fa-arrows-rotate', <span>{value}</span>),
  },
  {
    key: 'totalValue',
    header: thIcon('fa-sack-dollar', 'Tổng giá trị'),
    render: (value) => tdIcon('fa-coins', <strong>{new Intl.NumberFormat('vi-VN').format(Number(value || 0))}đ</strong>),
  },
  {
    key: 'latest',
    header: thIcon('fa-clock', 'Lần gần nhất'),
    render: (value) => tdIcon('fa-calendar-day', <span>{value}</span>),
  },
  {
    key: 'detail',
    header: thIcon('fa-circle-info', 'Chi tiết'),
    render: (value) => tdIcon('fa-receipt', <span className="ad-donor-detail">{value}</span>),
  },
  {
    key: 'action',
    header: thIcon('fa-up-right-from-square', ''),
    render: (_, row) => (
      <button type="button" className="ad-profile-btn" aria-label={`Xem hồ sơ ${row?.donor || ''}`}>
        <i className="fa-solid fa-id-card" aria-hidden />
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
    <AidCard
      title="Top người ủng hộ"
      subtitle="Theo tổng giá trị quy đổi"
      className="ad-col-12"
      titleIcon="fa-solid fa-trophy"
    >
      <StatusTable columns={COLUMNS} rows={rows} />
    </AidCard>
  )
}

