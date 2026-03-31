export default function QuarterBarChart({ items }) {
  const max = Math.max(...items.map((it) => it.value), 1)
  return (
    <div className="ad-quarter">
      {items.map((it) => (
        <div key={it.quarter} className="ad-quarter-col">
          <div className="ad-quarter-pill" style={{ height: `${Math.round((it.value / max) * 100)}%` }} data-val={it.value} />
          <span>{it.quarter}</span>
        </div>
      ))}
    </div>
  )
}

