import AidCard from '../shared/AidCard'
import QuarterBarChart from '../widgets/QuarterBarChart'
import EmptyState from '../widgets/EmptyState'

export default function QuarterCampaignSection({ items = [], className = 'ad-col-5' }) {
  if (!items.length) {
    return (
      <AidCard title="Số lượng chiến dịch theo quý" subtitle="Năm hiện tại" className={className}>
        <EmptyState message="Không có dữ liệu chiến dịch theo quý." />
      </AidCard>
    )
  }

  const total = items.reduce((sum, row) => sum + Number(row.value || 0), 0)

  return (
    <AidCard title="Số lượng chiến dịch theo quý" subtitle="Năm hiện tại" className={className}>
      <QuarterBarChart items={items} />
      <div className="ad-note">
        Tổng năm hiện tại: <strong>{total} chiến dịch</strong>
      </div>
    </AidCard>
  )
}

