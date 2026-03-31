import AidCard from '../shared/AidCard'
import MiniBarList from '../widgets/MiniBarList'
import EmptyState from '../widgets/EmptyState'

export default function TopNeedsSection({ items = [] }) {
  if (!items.length) {
    return (
      <AidCard title="Top nhu cầu còn thiếu" className="ad-col-6">
        <EmptyState message="DB chưa đủ dữ liệu để tính top nhu cầu còn thiếu." />
      </AidCard>
    )
  }

  const mapped = items.map((item) => {
    const required = Number(item.required || 0)
    const missing = Number(item.missing || 0)
    const supported = Number(item.supported || 0)
    const progress = required > 0 ? Math.max(0, Math.min(100, Math.round((supported / required) * 100))) : 0
    return {
      label: item.label,
      progress,
      missing: `Thiếu ${new Intl.NumberFormat('vi-VN').format(missing)}`,
    }
  })

  return (
    <AidCard title="Top nhu cầu còn thiếu" className="ad-col-6">
      <MiniBarList items={mapped} />
    </AidCard>
  )
}

