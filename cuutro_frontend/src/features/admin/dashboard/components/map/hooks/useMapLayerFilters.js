import { useMemo, useState } from 'react'

const DEFAULT_STATE = {
  request: true,
  campaign: true,
  warehouse: true,
  volunteer: true,
}

export function useMapLayerFilters() {
  const [filters, setFilters] = useState(DEFAULT_STATE)

  function toggleLayer(type) {
    setFilters((current) => ({ ...current, [type]: !current[type] }))
  }

  const activeTypes = useMemo(
    () => Object.entries(filters).filter(([, enabled]) => enabled).map(([type]) => type),
    [filters],
  )

  return { filters, activeTypes, toggleLayer }
}

