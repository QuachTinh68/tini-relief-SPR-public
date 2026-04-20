export function formatVnd(amount) {
  const n = Number(amount || 0)
  return `${new Intl.NumberFormat('vi-VN').format(n)} đ`
}

export function progressPct(received, target) {
  const t = Number(target || 0)
  if (!t) return 0
  return Math.min(100, Math.round((Number(received || 0) / t) * 100))
}
