export function formatQty(v) {
  const n = Number(v || 0)
  if (!Number.isFinite(n)) return '0'
  return Number.isInteger(n) ? String(n) : n.toFixed(2)
}

export function formatMoneyVnd(v) {
  const n = Number(v || 0)
  if (!Number.isFinite(n) || n <= 0) return '0 đ'
  return `${Math.round(n).toLocaleString('vi-VN')} đ`
}

export function isPendingApprovalStatus(code) {
  return ['PLEDGED', 'NEED_MORE_INFO', 'PAID_PENDING_CONFIRM'].includes(String(code || '').toUpperCase())
}

export function isShippingStatus(code) {
  return String(code || '').toUpperCase() === 'RECEIVED_PENDING_CONFIRM'
}

export function isAwaitingUserConfirmSentStatus(code) {
  return String(code || '').toUpperCase() === 'SCHEDULED'
}

export function isCompletedStatus(code) {
  return String(code || '').toUpperCase() === 'CONFIRMED'
}

export function lineDonorShipConfirmed(item) {
  return Boolean(item?.donorShipConfirmedAt ?? item?.donor_ship_confirmed_at)
}

export function itemUiFromPayload(item) {
  const kind = String(item?.kindCode || item?.kind_code || item?.kind || '').toUpperCase()
  const basis = kind === 'CASH'
    ? Number(item?.pledgedQty ?? item?.pledged ?? 0)
    : Number(item?.pledgedQty ?? item?.pledged ?? 0)
  if (basis <= 0) return 'REJECTED'
  const raw = String(item?.adminLineStatus ?? item?.admin_line_status ?? 'PENDING').toUpperCase()
  if (raw === 'CONFIRMED') return 'CONFIRMED'
  if (raw === 'APPROVED') return 'APPROVED'
  if (raw === 'REJECTED') return 'REJECTED'
  return 'PENDING'
}

export function itemHeaderStatusLabel(item, donationStatusCode) {
  const ui = itemUiFromPayload(item)
  if (ui === 'REJECTED') return 'Từ chối'
  if (ui === 'CONFIRMED') return 'Đã nhận'
  if (ui === 'APPROVED') {
    if (isShippingStatus(donationStatusCode) || lineDonorShipConfirmed(item)) return 'Đang gửi'
    return 'Đã duyệt'
  }
  return 'Chờ duyệt'
}

export function validateQtyDraft(rawValue, ceilingQty) {
  const safeCeiling = Number(ceilingQty || 0)
  if (!Number.isFinite(safeCeiling) || safeCeiling <= 0) {
    return 'Số đăng ký hiện tại bằng 0, không thể chỉnh.'
  }
  const normalizedRaw = String(rawValue ?? '').trim()
  if (!normalizedRaw) return 'Vui lòng nhập số lượng.'
  if (!/^\d+(\.\d+)?$/.test(normalizedRaw)) return 'Chỉ được nhập số hợp lệ.'
  const qty = Number(normalizedRaw)
  if (!Number.isFinite(qty)) return 'Giá trị không hợp lệ.'
  if (qty <= 0) return 'Số lượng phải lớn hơn 0.'
  if (qty > safeCeiling) return 'Tối đa bằng số lượng đăng ký'
  return null
}

export function normalizeReviewItem(item) {
  const pledged = Number(item?.pledgedQty ?? item?.pledged ?? item?.accepted ?? 0)
  const received = Number(item?.receivedQty ?? item?.received ?? 0)
  const registered = Number(item?.registeredQty ?? item?.pledged ?? pledged)
  const missing = Number.isFinite(Number(item?.missingQty))
    ? Number(item.missingQty)
    : Math.max(0, pledged - received)

  return {
    itemId: String(item?.itemId ?? item?.id ?? ''),
    itemName: item?.itemName || item?.name || 'Hạng mục',
    kindCode: String(item?.kindCode || item?.kind || 'ITEM').toUpperCase(),
    unit: item?.unit || '',
    pledgedQty: pledged,
    receivedQty: received,
    missingQty: missing,
    registeredQty: registered,
    requiredQty: Number(item?.requiredQty ?? item?.required ?? 0),
    progressPercent: item?.progressPercent ?? item?.progress,
    adminLineStatus: item?.adminLineStatus ?? item?.admin_line_status,
    donorShipConfirmedAt: item?.donorShipConfirmedAt ?? item?.donor_ship_confirmed_at,
  }
}
