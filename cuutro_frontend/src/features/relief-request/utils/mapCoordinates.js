/**
 * Tọa độ hợp lệ cho bước hiện trường (đã nhập số, không rỗng, không 0,0 mặc định).
 */
export function hasValidIncidentCoordinates(lat, lng) {
  const sl = String(lat ?? '').trim()
  const sn = String(lng ?? '').trim()
  if (!sl || !sn) return false
  const la = Number(sl)
  const ln = Number(sn)
  if (!Number.isFinite(la) || !Number.isFinite(ln)) return false
  if (Math.abs(la) < 1e-5 && Math.abs(ln) < 1e-5) return false
  return true
}
