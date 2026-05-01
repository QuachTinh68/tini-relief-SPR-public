import PropTypes from 'prop-types'
import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

export default function VolunteerTaskMap({ pins }) {
  const mapRef = useRef(null)
  const instanceRef = useRef(null)
  const layersRef = useRef([])

  useEffect(() => {
    if (!mapRef.current || instanceRef.current) return
    instanceRef.current = L.map(mapRef.current, { zoomControl: true }).setView([16.4637, 107.5909], 12)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(instanceRef.current)
  }, [])

  useEffect(() => {
    const map = instanceRef.current
    if (!map) return
    layersRef.current.forEach((layer) => map.removeLayer(layer))
    layersRef.current = []
    const points = (pins || []).filter((p) => Number.isFinite(p.lat) && Number.isFinite(p.lng))
    points.forEach((pin) => {
      const marker = L.circleMarker([pin.lat, pin.lng], {
        radius: 8,
        color: '#ffffff',
        weight: 2,
        fillColor: '#ef4444',
        fillOpacity: 0.95,
      }).addTo(map)
      marker.bindPopup(`<strong>${pin.title || 'Nhiệm vụ'}</strong><br/>${pin.address || ''}`)
      layersRef.current.push(marker)
    })
    if (points.length > 0) {
      map.fitBounds(L.latLngBounds(points.map((p) => [p.lat, p.lng])), { padding: [28, 28], maxZoom: 14 })
    }
  }, [pins])

  return (
    <article className="vdb-card">
      <div className="vdb-card-head"><h3>Bản đồ nhiệm vụ được giao</h3></div>
      <div className="vdb-map-wrap">
        <div className="vdb-map" ref={mapRef} />
      </div>
    </article>
  )
}

VolunteerTaskMap.propTypes = { pins: PropTypes.arrayOf(PropTypes.object) }
VolunteerTaskMap.defaultProps = { pins: [] }

