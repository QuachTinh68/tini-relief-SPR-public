export function haversineKm(lat1, lng1, lat2, lng2) {
  if (![lat1, lng1, lat2, lng2].every((v) => Number.isFinite(Number(v)))) return Number.POSITIVE_INFINITY
  const R = 6371
  const toRad = (d) => (d * Math.PI) / 180
  const a1 = Number(lat1)
  const o1 = Number(lng1)
  const a2 = Number(lat2)
  const o2 = Number(lng2)
  const dLat = toRad(a2 - a1)
  const dLng = toRad(o2 - o1)
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a1)) * Math.cos(toRad(a2)) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(a))
}
