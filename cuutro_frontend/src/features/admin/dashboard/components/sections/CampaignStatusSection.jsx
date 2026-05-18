import AidCard from '../shared/AidCard'
import DonutChart from '../widgets/DonutChart'
import Legend from '../widgets/Legend'
import EmptyState from '../widgets/EmptyState'

const COLORS = {
  ready: '#eab308',
  open: '#22c55e',
  closed_funding: '#3b82f6',
  ended: '#9ca3af',
}

export default function CampaignStatusSection({ items = [] }) {
  if (!items.length) {
    return (
      <AidCard title="Trạng thái chiến dịch" subtitle="Giai đoạn hệ thống" className="ad-col-4">
        <EmptyState message="Không có dữ liệu trạng thái chiến dịch." />
      </AidCard>
    )
  }

  const total = items.reduce((sum, item) => sum + Number(item.value || 0), 0) || 1
  const chartItems = items.map((item) => ({ ...item, color: COLORS[item.key] || '#6b7280' }))
  const legendItems = chartItems.map((item) => ({
    key: item.key,
    color: COLORS[item.key] || '#6b7280',
    label: item.label,
    value: `${item.value} (${Math.round((Number(item.value || 0) / total) * 100)}%)`,
  }))

  return (
    <AidCard title="Trạng thái chiến dịch" subtitle="Giai đoạn hệ thống" className="ad-col-4">
      <div className="ad-donut-wrap">
        <DonutChart items={chartItems} pie />
        <Legend items={legendItems} />
      </div>
    </AidCard>
  )
}

