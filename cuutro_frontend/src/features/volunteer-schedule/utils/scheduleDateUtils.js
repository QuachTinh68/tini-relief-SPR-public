export function iso(d) {
  const x = d instanceof Date ? d : new Date(d)
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`
}

export function parseYmd(s) {
  const p = String(s || '').split('-').map(Number)
  return new Date(p[0], p[1] - 1, p[2])
}

export function startDay(d) {
  const x = d instanceof Date ? d : new Date(d)
  return new Date(x.getFullYear(), x.getMonth(), x.getDate())
}

export function addDays(d, k) {
  const x = d instanceof Date ? d : new Date(d)
  return new Date(x.getFullYear(), x.getMonth(), x.getDate() + k)
}

export function dateOnly(x) {
  const d = x instanceof Date ? x : new Date(x)
  return iso(d)
}

export function weekStart(d) {
  const x = startDay(d)
  const off = x.getDay() === 0 ? 6 : x.getDay() - 1
  return addDays(x, -off)
}

export function fd(x) {
  return new Date(x).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })
}

export function ft(x) {
  return new Date(x).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
}

export function fdt(x) {
  return `${fd(x)} ${ft(x)}`
}
