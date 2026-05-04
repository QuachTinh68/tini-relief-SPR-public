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

/** Hiển thị ô nhập: nhóm nghìn theo vi-VN (dấu .). `digitString` là chuỗi chỉ gồm chữ số lưu trong state. */
export function formatVndAmountDisplay(digitString) {
  const digits = String(digitString ?? '').replace(/\D/g, '')
  if (!digits) return ''
  const n = Number(digits)
  if (!Number.isFinite(n)) return ''
  return new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 0 }).format(n)
}

/** Chuẩn hoá chữ số di động VN: +84 / 84 → 0..., tối đa 10 chữ số sau khi có 0 đầu. */
export function normalizeVnMobileDigits(input) {
  let d = String(input ?? '').replace(/\D/g, '')
  if (d.startsWith('84')) d = `0${d.slice(2)}`
  return d.slice(0, 10)
}

/** Định dạng hiển thị SĐT di động VN: 0xxx xxx xxx */
export function formatVnPhoneLoose(input) {
  const d = normalizeVnMobileDigits(input)
  if (!d) return ''
  if (d.length <= 4) return d
  if (d.length <= 7) return `${d.slice(0, 4)} ${d.slice(4)}`
  return `${d.slice(0, 4)} ${d.slice(4, 7)} ${d.slice(7, 10)}`
}

/**
 * Ô liên hệ (SĐT / Zalo / Email): format cụm đầu khi chỉ nhập ký tự kiểu SĐT;
 * có @ hoặc chữ cái → giữ nguyên; phần sau ký tự `|` không đụng.
 */
export function formatVehicleContactInput(raw) {
  const s = String(raw ?? '')
  const pipeIdx = s.indexOf('|')
  const head = pipeIdx >= 0 ? s.slice(0, pipeIdx) : s
  const tail = pipeIdx >= 0 ? s.slice(pipeIdx) : ''

  const headTrimEnd = head.replace(/\s+$/g, '')
  if (headTrimEnd.includes('@')) {
    return pipeIdx >= 0 ? `${head}${tail}` : s
  }

  const looksLikePhoneOnly = /^[+\d\s().-]+$/.test(headTrimEnd)
  if (looksLikePhoneOnly && /\d/.test(headTrimEnd)) {
    const formatted = formatVnPhoneLoose(headTrimEnd)
    return tail ? `${formatted}${tail}` : formatted
  }

  return s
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
