export default function MapInfoPanel({ selected }) {
  if (!selected) {
    return (
      <div className="ad-map-info">
        Chọn một marker để xem chi tiết điều phối (tên, số hộ ảnh hưởng, nhu cầu chính).
      </div>
    )
  }

  return (
    <div className="ad-map-info">
      <strong>{selected.title}</strong>
      <br />
      Số hộ ảnh hưởng: {selected.affectedPeople || 0}
      <br />
      Nhu cầu chính: {(selected.categoryCodes || []).join(', ') || '—'}
    </div>
  )
}

