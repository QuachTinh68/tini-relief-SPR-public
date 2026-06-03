import AidCard from '../shared/AidCard'
import DonutChart from '../widgets/DonutChart'
import Legend from '../widgets/Legend'
import EmptyState from '../widgets/EmptyState'

const COLORS = {
  cash: '#16a34a',
  item: '#3b82f6',
  asset: '#f59e0b',
  service: '#9ca3af',
  human: '#ef4444',
}

export default function ContributionStructureSection({ items = [], className = 'ad-col-6' }) {
  if (!items.length) {
    return (
      <AidCard title="Cơ cấu đóng góp" className={className}>
        <EmptyState message="Không có dữ liệu đóng góp để vẽ cơ cấu." />
      </AidCard>
    )
  }

  const total = items.reduce((sum, it) => sum + Number(it.value || 0), 0) || 1
  const chartItems = items.map((it) => ({ ...it, color: COLORS[it.key] || '#6b7280' }))
  const legendItems = chartItems.map((it) => ({
    key: it.label,
    label: it.label,
    value: `${Math.round((Number(it.value || 0) / total) * 100)}%`,
    color: COLORS[it.key] || '#6b7280',
  }))

  return (
    <AidCard title="Cơ cấu đóng góp" className={className}>
      <div className="ad-donut-wrap">
        <DonutChart items={chartItems} pie />
        <Legend items={legendItems} />
      </div>
    </AidCard>
  )
}

