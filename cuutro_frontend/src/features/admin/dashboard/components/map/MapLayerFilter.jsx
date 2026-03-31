const LABELS = {
  request: 'Yêu cầu',
  campaign: 'Chiến dịch',
  warehouse: 'Kho',
  volunteer: 'TNV',
}

export default function MapLayerFilter({ filters, onToggle }) {
  return (
    <div className="ad-map-filter">
      {Object.entries(filters).map(([type, active]) => (
        <button
          key={type}
          type="button"
          className={active ? 'active' : 'inactive'}
          onClick={() => onToggle(type)}
        >
          {LABELS[type] || type}
        </button>
      ))}
    </div>
  )
}

