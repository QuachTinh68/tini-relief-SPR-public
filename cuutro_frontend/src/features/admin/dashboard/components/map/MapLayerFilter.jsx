import { getMarkerColor } from './MapMarkerFactory'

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
          className={`ad-map-filter-btn ${active ? 'active' : 'inactive'}`}
          style={{ '--layer-color': getMarkerColor(type) }}
          onClick={() => onToggle(type)}
        >
          <span className="ad-map-filter-dot" aria-hidden />
          {LABELS[type] || type}
        </button>
      ))}
    </div>
  )
}

