import { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

const DETAIL_ICON_ZOOM = 11

const ICON_RELIEF = new URL('../../../assets/icons/map_icon/hand-holding-heart-solid-full.svg', import.meta.url).href
const ICON_DISASTER = new URL('../../../assets/icons/map_icon/cloud-showers-heavy-solid-full.svg', import.meta.url).href
const ICON_ENVIRONMENT = new URL('../../../assets/icons/map_icon/leaf-solid-full.svg', import.meta.url).href
const ICON_EDUCATION = new URL('../../../assets/icons/map_icon/school-solid-full.svg', import.meta.url).href
const ICON_COMMUNITY = new URL('../../../assets/icons/map_icon/users-solid-full.svg', import.meta.url).href
const ICON_MEDICAL = new URL('../../../assets/icons/map_icon/hand-holding-medical-solid.svg', import.meta.url).href

function getCellSizeByZoom(zoom) {
  const cellSize = 8 / (2 ** Math.max(0, zoom - 5))
  return Math.min(6, Math.max(0.03, cellSize))
}

function clusterItems(items, zoom) {
  const cellSize = getCellSizeByZoom(zoom)
  const groups = new Map()
  items.forEach((item) => {
    const keyLat = Math.floor(item.lat / cellSize)
    const keyLng = Math.floor(item.lng / cellSize)
    const key = `${keyLat}:${keyLng}`
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key).push(item)
  })
  return Array.from(groups.values())
}

function normalizeText(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9_\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function resolveMarkerIcon(item) {
  const codes = Array.isArray(item?.categoryCodes)
    ? item.categoryCodes.map((value) => normalizeText(value).replace(/\s+/g, '_'))
    : []
  const categoryName = normalizeText(item?.categoryName)

  if (item?.kind === 'request' || codes.some((v) => v.includes('cuu_tro')) || categoryName.includes('yeu cau')) {
    return ICON_DISASTER
  }
  if (codes.some((v) => v.includes('thien_tai')) || categoryName.includes('thien tai')) return ICON_DISASTER
  if (codes.some((v) => v.includes('moi_truong')) || categoryName.includes('moi truong')) return ICON_ENVIRONMENT
  if (codes.some((v) => v.includes('giao_duc')) || categoryName.includes('giao duc')) return ICON_EDUCATION
  if (codes.some((v) => v.includes('y_te')) || categoryName.includes('y te')) return ICON_MEDICAL
  if (
    codes.some((v) => v.includes('tre_em') || v.includes('nguoi_gia') || v.includes('xoa_ngheo'))
    || categoryName.includes('tre em')
    || categoryName.includes('nguoi')
    || categoryName.includes('ngheo')
  ) return ICON_COMMUNITY
  return ICON_RELIEF
}

function isCampaignEnded(item) {
  const s = String(item?.status || item?.statusCode || '').toUpperCase()
  if (s === 'CLOSED' || s === 'ARCHIVED') return true
  const endAt = item?.fundraisingEndAt || item?.endAt || item?.endedAt
  if (!endAt) return false
  const d = new Date(endAt)
  if (Number.isNaN(d.getTime())) return false
  return d.getTime() < Date.now()
}

function isMissionRequest(item) {
  return item?.kind === 'request'
}

function resolveClusterTone(group) {
  const requestCount = group.filter((it) => isMissionRequest(it)).length
  const campaignCount = group.length - requestCount
  if (requestCount > 0 && campaignCount > 0) return 'scope-mixed'
  if (requestCount > 0) return 'request'
  const endedCount = group.reduce((acc, it) => acc + (isCampaignEnded(it) ? 1 : 0), 0)
  if (endedCount === 0) return 'active'
  if (endedCount === group.length) return 'ended'
  return 'mixed'
}

function createMapMarker(item, isActive) {
  const iconUrl = resolveMarkerIcon(item)
  const isRequest = isMissionRequest(item)
  const isEnded = !isRequest && isCampaignEnded(item)
  const pinClass = [
    'cm-marker__pin',
    isRequest ? 'is-mission-request' : '',
    isEnded ? 'is-ended' : '',
    isActive ? 'is-active' : '',
  ].filter(Boolean).join(' ')
  return L.divIcon({
    className: 'cm-marker',
    html: `<span class="${pinClass}"><img src="${iconUrl}" alt="" /></span>`,
    iconSize: [34, 34],
    iconAnchor: [17, 17],
  })
}

function createClusterMarker(count, tone = 'active') {
  const size = count >= 80 ? 'xl' : count >= 30 ? 'lg' : count >= 10 ? 'md' : 'sm'
  const toneClass =
    tone === 'ended' ? 'is-ended'
      : tone === 'mixed' ? 'is-mixed'
        : tone === 'request' ? 'is-request'
          : tone === 'scope-mixed' ? 'is-scope-mixed'
            : 'is-active'
  return L.divIcon({
    className: 'cm-cluster',
    html: `<span class="cm-cluster__bubble ${size} ${toneClass}">${count}</span>`,
    iconSize: [44, 44],
    iconAnchor: [22, 22],
  })
}

function emitBounds(map, onBoundsChange) {
  if (!onBoundsChange) return
  const b = map.getBounds()
  onBoundsChange({
    south: b.getSouth(),
    north: b.getNorth(),
    west: b.getWest(),
    east: b.getEast(),
  })
}

export default function CampaignMapCanvas({
  items,
  selectedId,
  onSelectItem,
  onBoundsChange,
}) {
  const containerRef = useRef(null)
  const mapRef = useRef(null)
  const layerRef = useRef(null)
  const [mapZoom, setMapZoom] = useState(6)

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return

    const map = L.map(containerRef.current, { zoomControl: true, scrollWheelZoom: true }).setView([16.5, 107.5], 6)
    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
      maxZoom: 20,
    }).addTo(map)

    layerRef.current = L.layerGroup().addTo(map)
    map.on('moveend', () => emitBounds(map, onBoundsChange))
    map.on('zoomend', () => setMapZoom(map.getZoom()))
    mapRef.current = map
    setMapZoom(map.getZoom())
    emitBounds(map, onBoundsChange)

    return () => {
      map.remove()
      mapRef.current = null
      layerRef.current = null
    }
  }, [onBoundsChange])

  useEffect(() => {
    if (!mapRef.current || !layerRef.current) return
    const map = mapRef.current
    const layer = layerRef.current
    layer.clearLayers()
    if (!items.length) return

    const groups = clusterItems(items, mapZoom)
    groups.forEach((group) => {
      const shouldShowDetailIcons = mapZoom >= DETAIL_ICON_ZOOM
      if (shouldShowDetailIcons && group.length === 1) {
        const item = group[0]
        const marker = L.marker([item.lat, item.lng], { icon: createMapMarker(item, item.id === selectedId) })
        marker.bindTooltip(item.title, { direction: 'top', offset: [0, -8] })
        marker.on('click', () => onSelectItem?.(item))
        marker.addTo(layer)
        return
      }

      const avgLat = group.reduce((sum, item) => sum + item.lat, 0) / group.length
      const avgLng = group.reduce((sum, item) => sum + item.lng, 0) / group.length
      const tone = resolveClusterTone(group)
      const clusterMarker = L.marker([avgLat, avgLng], { icon: createClusterMarker(group.length, tone) })
      clusterMarker.on('click', () => {
        const bounds = L.latLngBounds(group.map((item) => [item.lat, item.lng]))
        map.fitBounds(bounds, { padding: [32, 32], maxZoom: 17 })
      })
      clusterMarker.addTo(layer)
    })
  }, [items, selectedId, onSelectItem, mapZoom])

  useEffect(() => {
    if (!mapRef.current || !selectedId) return
    const target = items.find((item) => item.id === selectedId)
    if (!target) return
    mapRef.current.flyTo([target.lat, target.lng], Math.max(mapRef.current.getZoom(), 12), {
      duration: 0.5,
    })
  }, [selectedId, items])

  return <div ref={containerRef} className="cm-map-canvas" />
}
