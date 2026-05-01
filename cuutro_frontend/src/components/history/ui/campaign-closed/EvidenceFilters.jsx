export default function EvidenceFilters({
  q,
  type,
  onChange,
}) {
  return (
    <div className="evidence-toolbar hidden-print" style={{ marginTop: 12 }}>
      <div className="search-wrap">
        <i className="fa-solid fa-magnifying-glass" aria-hidden="true" style={{ color: '#64748b' }} />
        <input
          value={q}
          onChange={(e) => onChange({ q: e.target.value })}
          placeholder="Tìm theo tên tệp, ghi chú..."
        />
      </div>
      <select value={type} onChange={(e) => onChange({ type: e.target.value })}>
        <option value="ALL">Tất cả loại tệp</option>
        <option value="image">Ảnh</option>
        <option value="video">Video</option>
      </select>
    </div>
  )
}

