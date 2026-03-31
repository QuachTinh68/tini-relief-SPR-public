import L from 'leaflet'

const MARKER_COLORS = {
  request: '#ef4444',
  campaign: '#22c55e',
  warehouse: '#3b82f6',
  volunteer: '#f59e0b',
}

export function getMarkerColor(type) {
  return MARKER_COLORS[type] || '#6b7280'
}

export function createMarkerIcon(type) {
  return L.divIcon({
    className: 'ad-map-marker',
    html: `<span style="background:${getMarkerColor(type)}"></span>`,
    iconSize: [14, 14],
    iconAnchor: [7, 7],
    popupAnchor: [0, -10],
  })
}

