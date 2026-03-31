import { useEffect, useRef } from 'react'
import L from 'leaflet'
import { createMarkerIcon } from '../MapMarkerFactory'

function validCoordinate(lat, lng) {
  return Number.isFinite(lat) && Number.isFinite(lng)
}

export function useReliefMap({ containerRef, items, activeTypes, onMarkerClick }) {
  const mapRef = useRef(null)
  const layerGroupsRef = useRef({})

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return
    mapRef.current = L.map(containerRef.current, { zoomControl: true, scrollWheelZoom: true }).setView([16.44, 107.58], 8)
    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
    }).addTo(mapRef.current)
  }, [containerRef])

  useEffect(() => {
    if (!mapRef.current) return
    const map = mapRef.current

    // Cleanup old groups first.
    Object.values(layerGroupsRef.current).forEach((group) => map.removeLayer(group))
    layerGroupsRef.current = {}

    const bounds = []
    items.forEach((item) => {
      if (!validCoordinate(item.lat, item.lng)) return
      if (!activeTypes.includes(item.type)) return
      const group = layerGroupsRef.current[item.type] || L.layerGroup().addTo(map)
      layerGroupsRef.current[item.type] = group

      const marker = L.marker([item.lat, item.lng], { icon: createMarkerIcon(item.type) })
      marker.bindTooltip(item.title, { direction: 'top', offset: [0, -8] })
      marker.bindPopup(
        `<div class="ad-map-popup"><strong>${item.title}</strong>Số hộ ảnh hưởng: ${item.affectedPeople || 0}<br>Nhu cầu chính: ${(item.categoryCodes || []).join(', ') || '—'}</div>`,
      )
      marker.on('click', () => onMarkerClick(item))
      marker.addTo(group)
      bounds.push([item.lat, item.lng])
    })

    if (bounds.length) map.fitBounds(bounds, { padding: [22, 22] })
  }, [items, activeTypes, onMarkerClick])

  return { mapRef }
}

