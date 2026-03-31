import { useCallback, useMemo, useRef, useState } from 'react'
import 'leaflet/dist/leaflet.css'
import { useReliefMap } from './hooks/useReliefMap'
import { useMapLayerFilters } from './hooks/useMapLayerFilters'
import MapLayerFilter from './MapLayerFilter'
import MapInfoPanel from './MapInfoPanel'

function isValidPoint(item) {
  return Number.isFinite(item?.lat) && Number.isFinite(item?.lng)
}

export default function ReliefMap({ items }) {
  const containerRef = useRef(null)
  const [selected, setSelected] = useState(null)
  const { filters, activeTypes, toggleLayer } = useMapLayerFilters()

  const validItems = useMemo(() => (items || []).filter(isValidPoint), [items])
  const handleMarkerClick = useCallback((item) => setSelected(item), [])

  useReliefMap({
    containerRef,
    items: validItems,
    activeTypes,
    onMarkerClick: handleMarkerClick,
  })

  return (
    <>
      <div ref={containerRef} className="ad-map-canvas" />
      <MapLayerFilter filters={filters} onToggle={toggleLayer} />
      <MapInfoPanel selected={selected} />
    </>
  )
}

