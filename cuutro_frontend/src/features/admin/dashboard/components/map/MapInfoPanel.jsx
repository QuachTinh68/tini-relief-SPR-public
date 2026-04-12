export default function MapInfoPanel({ selected }) {
  if (!selected) {
    return null
  }

  return (
    <div className="ad-map-info">
      <strong>{selected.title}</strong>
      <br />
      Số hộ ảnh hưởng: {selected.affectedPeople || 0}
      <br />
      Nhu cầu chính: {(selected.categoryCodes || []).join(', ') || '—'}
      {Number.isFinite(selected.lat) && Number.isFinite(selected.lng) ? (
        <>
          <br />
          <a
            className="ad-map-route-link"
            href={`https://www.google.com/maps/dir/?api=1&destination=${selected.lat},${selected.lng}&travelmode=driving`}
            target="_blank"
            rel="noreferrer"
          >
            Chỉ đường trên Google Maps
          </a>
        </>
      ) : null}
    </div>
  )
}

