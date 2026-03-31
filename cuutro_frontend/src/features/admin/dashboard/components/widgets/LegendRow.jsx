export default function LegendRow({ color, label, value }) {
  return (
    <div className="ad-legend-row">
      <span className="ad-legend-label">
        <i className="ad-legend-dot" style={{ background: color }} />
        {label}
      </span>
      <strong>{value}</strong>
    </div>
  )
}

