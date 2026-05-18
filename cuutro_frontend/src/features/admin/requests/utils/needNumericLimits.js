/** Khớp PostgreSQL: qty numeric(18,3), amount numeric(18,2) */
export const NEED_QTY_MAX = 999999999999999.999
export const NEED_AMOUNT_MAX = 9999999999999999.99

const NEED_QTY_MAX_INT_DIGITS = 15
const NEED_QTY_MAX_SCALE = 3
const NEED_AMOUNT_MAX_INT_DIGITS = 16
const NEED_AMOUNT_MAX_SCALE = 2

export function sanitizeNeedNumericInput(raw) {
  const text = String(raw ?? '').replace(/,/g, '').trim()
  if (!text) return ''
  let out = ''
  let dotUsed = false
  for (const ch of text) {
    if (ch >= '0' && ch <= '9') {
      out += ch
      continue
    }
    if (ch === '.' && !dotUsed) {
      dotUsed = true
      out += ch
    }
  }
  return out
}

function parseNeedNumericParts(raw) {
  const text = sanitizeNeedNumericInput(raw)
  if (!text || text === '.') return null
  const [intPart = '', fracPart = ''] = text.split('.')
  if (!/^\d+$/.test(intPart || '0') && intPart !== '') return null
  if (fracPart && !/^\d+$/.test(fracPart)) return null
  return { intPart: intPart || '0', fracPart }
}

export function exceedsNeedQtyLimit(raw) {
  return exceedsNumericLimit(raw, NEED_QTY_MAX_INT_DIGITS, NEED_QTY_MAX_SCALE, NEED_QTY_MAX)
}

export function exceedsNeedAmountLimit(raw) {
  return exceedsNumericLimit(raw, NEED_AMOUNT_MAX_INT_DIGITS, NEED_AMOUNT_MAX_SCALE, NEED_AMOUNT_MAX)
}

function exceedsNumericLimit(raw, maxIntDigits, maxScale, maxValue) {
  const parts = parseNeedNumericParts(raw)
  if (!parts) return false
  const intDigits = parts.intPart.replace(/^0+/, '') || '0'
  if (intDigits.length > maxIntDigits) return true
  if (parts.fracPart.length > maxScale) return true
  const numeric = Number(`${parts.intPart}.${parts.fracPart || '0'}`)
  if (!Number.isFinite(numeric)) return true
  return numeric > maxValue
}

export function parseNeedNumericValue(raw) {
  const text = sanitizeNeedNumericInput(raw)
  if (!text || text === '.') return null
  const numeric = Number(text)
  return Number.isFinite(numeric) ? numeric : null
}
