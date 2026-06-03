export function labelCloseoutKind(kind) {
  const value = String(kind || '').trim().toUpperCase()
  if (value === 'CASH') return 'Tiền mặt'
  if (value === 'ITEM') return 'Hiện vật'
  if (value === 'ASSET') return 'Tài sản mượn'
  if (value === 'SERVICE') return 'Dịch vụ'
  if (value === 'HUMAN') return 'Nhân lực'
  if (value === 'OTHER') return 'Khác'
  return value ? 'Loại khác' : 'Khác'
}

function clampPercent(value) {
  return Math.max(0, Math.min(100, Math.round(Number(value || 0))))
}

export function buildCloseoutNeedMetrics(rows = []) {
  return (Array.isArray(rows) ? rows : []).map((row) => {
    const kind = String(row?.kind || '').toUpperCase()
    const isCash = kind === 'CASH'
    const required = Number(isCash ? row?.requiredAmount : row?.requiredQty)
    const received = Number(isCash ? row?.receivedAmount : row?.receivedQty)
    const percent = required > 0 ? clampPercent((received / required) * 100) : 0

    return {
      kind,
      label: labelCloseoutKind(kind),
      required,
      received,
      percent,
      isCash,
    }
  })
}

export function calculateCloseoutOverallPct(rows = []) {
  const metrics = buildCloseoutNeedMetrics(rows).filter((row) => row.required > 0)
  if (!metrics.length) return 0
  const totalPercent = metrics.reduce((sum, row) => sum + row.percent, 0)
  return clampPercent(totalPercent / metrics.length)
}
