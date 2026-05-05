export default function ReportTabs({ value, counts, onChange }) {
  const tabs = [
    { key: 'ALL', label: 'Tất cả', count: counts?.all ?? 0 },
    { key: 'PENDING', label: 'Chờ xử lý', count: counts?.pending ?? 0 },
    { key: 'APPROVED', label: 'Đã duyệt', count: counts?.approved ?? 0 },
    { key: 'PUBLIC', label: 'Đã public', count: counts?.published ?? 0 },
    { key: 'REJECTED', label: 'Từ chối', count: counts?.rejected ?? 0 },
  ]

  return (
    <div className="acr-tabs">
      {tabs.map((t) => (
        <button
          key={t.key}
          type="button"
          className={`acr-tab ${value === t.key ? 'active' : ''}`.trim()}
          onClick={() => onChange?.(t.key)}
        >
          {t.label} ({t.count})
        </button>
      ))}
    </div>
  )
}

