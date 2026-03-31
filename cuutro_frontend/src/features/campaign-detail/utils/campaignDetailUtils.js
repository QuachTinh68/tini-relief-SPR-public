import { CONFIG } from '../data/campaignDetailData'

export function createItems(items) {
  return items.map((item) => ({ ...item, checked: false }))
}

export function formatMoney(value) {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(Number(value || 0))
}

/** Chuỗi số nguyên VND cho ô nhập: bỏ ký tự lạ, bỏ số 0 thừa đầu; rỗng khi xóa hết. */
export function sanitizeVndAmountInput(raw) {
  const digits = String(raw ?? '').replace(/\D/g, '')
  if (!digits) return ''
  const n = Number(digits)
  if (!Number.isFinite(n)) return ''
  return String(Math.max(0, Math.trunc(n)))
}

export function sanitizeTransferText(text) {
  return (text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9 ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 55)
}

export function buildQRUrl(amount, addInfo) {
  const params = new URLSearchParams({
    amount: String(amount || 0),
    addInfo,
    accountName: CONFIG.accountName,
  })

  return `https://img.vietqr.io/image/${CONFIG.bankId}-${CONFIG.accountNo}-${CONFIG.template}.png?${params.toString()}`
}
