import AidCard from '../shared/AidCard'
import DonutChart from '../widgets/DonutChart'
import Legend from '../widgets/Legend'
import EmptyState from '../widgets/EmptyState'

const COLORS = {
  active_loan: '#16a34a',
  return_pending: '#f59e0b',
  returned: '#3b82f6',
  damaged: '#ef4444',
  lost: '#9ca3af',
}

export default function AssetReturnSection({ items = [] }) {
  if (!items.length) {
    return (
      <AidCard title="Tài sản mượn & hoàn trả" className="ad-col-6">
        <EmptyState message="Không có dữ liệu tài sản/hoàn trả." />
      </AidCard>
    )
  }

  const chartItems = items.map((it) => ({ ...it, color: COLORS[it.key] || '#6b7280' }))
  const legendItems = chartItems.map((it) => ({
    key: it.label,
    label: it.label,
    value: String(it.value),
    color: COLORS[it.key] || '#6b7280',
  }))

  return (
    <AidCard title="Tài sản mượn & hoàn trả" className="ad-col-6">
      <div className="ad-donut-wrap">
        <DonutChart items={chartItems} size={140} pie />
        <Legend items={legendItems} />
      </div>
    </AidCard>
  )
}

