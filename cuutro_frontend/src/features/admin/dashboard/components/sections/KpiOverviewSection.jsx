import KpiCard from '../widgets/KpiCard'
import EmptyState from '../widgets/EmptyState'

export default function KpiOverviewSection({ items, onKpiNavigate }) {
  if (!items?.length) {
    return <section className="ad-row ad-kpi-grid"><EmptyState message="Không có dữ liệu KPI từ database." /></section>
  }

  return (
    <section className="ad-row ad-kpi-grid">
      {items.map((item) => (
        <KpiCard
          key={item.id}
          icon={item.icon}
          label={item.label}
          value={item.value}
          tone={item.tone}
          onClick={item.to && onKpiNavigate ? () => onKpiNavigate(item.to) : undefined}
        />
      ))}
    </section>
  )
}

