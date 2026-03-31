export default function DonutChart({ items, size = 160, pie = true }) {
  const total = items.reduce((sum, item) => sum + Number(item.value || 0), 0) || 1
  let offset = 0
  const segments = items.map((item) => {
    const pct = (Number(item.value || 0) / total) * 100
    const out = `${item.color} ${offset}% ${offset + pct}%`
    offset += pct
    return out
  })

  return (
    <div
      className={`ad-donut ${pie ? 'ad-pie' : ''}`}
      style={{ width: size, height: size, background: `conic-gradient(${segments.join(', ')})` }}
      aria-hidden
    />
  )
}

