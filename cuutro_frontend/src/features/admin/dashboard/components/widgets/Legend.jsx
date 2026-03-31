import LegendRow from './LegendRow'

export default function Legend({ items }) {
  return (
    <div className="ad-legend">
      {items.map((item) => (
        <LegendRow key={item.key || item.label} color={item.color} label={item.label} value={item.value} />
      ))}
    </div>
  )
}

