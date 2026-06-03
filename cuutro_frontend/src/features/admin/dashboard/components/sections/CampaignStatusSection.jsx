import AidCard from '../shared/AidCard'
import DonutChart from '../widgets/DonutChart'
import Legend from '../widgets/Legend'
import EmptyState from '../widgets/EmptyState'

const COLORS = {
  ready: '#eab308',
  open: '#22c55e',
  ended: '#9ca3af',
}

const HIDDEN_STATUS_KEYS = new Set(['closed_funding'])

export default function CampaignStatusSection({ items = [], className = 'ad-col-4' }) {
  const visibleItems = items.filter((item) => !HIDDEN_STATUS_KEYS.has(item.key))

  if (!visibleItems.length) {
    return (
      <AidCard title="Trạng thái chiến dịch" subtitle="Giai đoạn hệ thống" className={className}>
        <EmptyState message="Không có dữ liệu trạng thái chiến dịch." />
      </AidCard>
    )
  }

  const total = visibleItems.reduce((sum, item) => sum + Number(item.value || 0), 0) || 1
  const chartItems = visibleItems.map((item) => ({ ...item, color: COLORS[item.key] || '#6b7280' }))
  const legendItems = chartItems.map((item) => ({
    key: item.key,
    color: COLORS[item.key] || '#6b7280',
    label: item.label,
    value: `${item.value} (${Math.round((Number(item.value || 0) / total) * 100)}%)`,
  }))

  return (
    <AidCard title="Trạng thái chiến dịch" subtitle="Giai đoạn hệ thống" className={className}>
      <div className="ad-donut-wrap">
        <DonutChart items={chartItems} pie />
        <Legend items={legendItems} />
      </div>
    </AidCard>
  )
}

