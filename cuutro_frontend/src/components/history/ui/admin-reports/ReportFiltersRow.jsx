export default function ReportFiltersRow({
  q,
  onQueryChange,
}) {
  return (
    <div className="acr-filters">
      <div className="acr-search-wrap">
        <i className="fa-solid fa-magnifying-glass acr-search-ico" aria-hidden />
        <input
          className="acr-input acr-search"
          value={q ?? ''}
          placeholder="Tìm báo cáo, chiến dịch, người tạo..."
          onChange={(e) => onQueryChange?.(e.target.value)}
        />
      </div>
    </div>
  )
}

