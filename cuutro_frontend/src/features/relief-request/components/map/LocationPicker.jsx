import { useEffect, useRef } from 'react'
import PropTypes from 'prop-types'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

const DEFAULT_CENTER = [16.4637, 107.5909]
const DEFAULT_ZOOM = 8

function buildTileLayer() {
  return L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors',
  })
}

function LocationPicker({ lat, lng, onPick }) {
  const containerRef = useRef(null)
  const mapRef = useRef(null)
  const markerRef = useRef(null)

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return
    // HMR/StrictMode can leave leaflet marker on the DOM node.
    if (containerRef.current._leaflet_id) {
      delete containerRef.current._leaflet_id
    }
    mapRef.current = L.map(containerRef.current, {
      zoomControl: true,
      scrollWheelZoom: true,
    }).setView(DEFAULT_CENTER, DEFAULT_ZOOM)

    buildTileLayer().addTo(mapRef.current)

    mapRef.current.on('click', (event) => {
      const nextLat = Number(event.latlng.lat).toFixed(7)
      const nextLng = Number(event.latlng.lng).toFixed(7)
      onPick(nextLat, nextLng)
    })
  }, [onPick])

  useEffect(() => {
    const map = mapRef.current
    if (!map) return
    const hasPoint = Number.isFinite(lat) && Number.isFinite(lng)
    if (!hasPoint) return

    if (!markerRef.current) {
      markerRef.current = L.marker([lat, lng]).addTo(map)
    } else {
      markerRef.current.setLatLng([lat, lng])
    }
    markerRef.current.bindPopup(`Vị trí đã chọn: ${lat.toFixed(6)}, ${lng.toFixed(6)}`)
    map.setView([lat, lng], 14)
  }, [lat, lng])

  useEffect(() => () => {
    if (mapRef.current) {
      mapRef.current.remove()
      mapRef.current = null
      markerRef.current = null
    }
  }, [])

  return <div ref={containerRef} className="rr-leaflet-map" />
}

LocationPicker.propTypes = {
  lat: PropTypes.number,
  lng: PropTypes.number,
  onPick: PropTypes.func.isRequired,
}

LocationPicker.defaultProps = {
  lat: null,
  lng: null,
}

export default LocationPicker

