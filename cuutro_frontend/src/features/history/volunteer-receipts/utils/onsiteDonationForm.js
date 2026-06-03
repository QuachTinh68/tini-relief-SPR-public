export function normalizeVietnamPhone(raw) {
  const s = String(raw ?? '').trim()
  if (!s) return ''
  const compact = s.replace(/[\s.-]/g, '')
  if (!compact) return ''
  if (compact.startsWith('+84')) return `0${compact.slice(3)}`
  if (compact.startsWith('84')) return `0${compact.slice(2)}`
  return compact
}

export function isValidVietnamPhone(raw) {
  const original = String(raw ?? '').trim()
  if (!original) return false
  if (!/^[+0-9][0-9\s.-]*$/.test(original)) return false
  const normalized = normalizeVietnamPhone(raw)
  return /^(03|05|07|08|09)\d{8}$/.test(normalized)
}

function firstCashNeed(needOptions) {
  return (Array.isArray(needOptions) ? needOptions : []).find(
    (n) => String(n?.kind || '').toUpperCase() === 'CASH',
  )
}

function resolveNeedId(item, needOptions) {
  const kind = String(item?.kind || '').toUpperCase()
  let needId = item?.needId ? String(item.needId) : ''
  if (!needId && kind === 'CASH') {
    const cash = firstCashNeed(needOptions)
    if (cash?.needId) needId = String(cash.needId)
  }
  return needId
}

/** @returns {string} Lỗi tiếng Việt hoặc chuỗi rỗng nếu hợp lệ */
export function validateOnsiteDonationForm(form, needOptions = []) {
  if (!form?.campaignId) {
    return 'Vui lòng chọn chiến dịch.'
  }

  const phoneRaw = String(form?.donorPhone || '').trim()
  if (!phoneRaw) {
    return 'Vui lòng nhập số điện thoại người đóng góp.'
  }
  if (!isValidVietnamPhone(phoneRaw)) {
    return 'Số điện thoại không hợp lệ (VD: 0901234567 hoặc +84901234567).'
  }

  const items = Array.isArray(form?.items) ? form.items : []
  if (items.length === 0) {
    return 'Vui lòng thêm ít nhất một hạng mục thực nhận.'
  }

  for (let i = 0; i < items.length; i += 1) {
    const it = items[i]
    const line = i + 1
    const kind = String(it?.kind || '').toUpperCase()

    if (!kind) {
      return `Dòng ${line}: vui lòng chọn loại hạng mục.`
    }

    const needId = resolveNeedId(it, needOptions)
    if (!needId) {
      if (kind === 'CASH') {
        return 'Chiến dịch chưa có nhu cầu tiền mặt (CASH). Vui lòng chọn hạng mục khác hoặc bổ sung nhu cầu chiến dịch.'
      }
      return `Dòng ${line}: vui lòng chọn hạng mục của chiến dịch.`
    }

    const qty = Number(String(it?.receivedQty ?? '').replace(/[^\d]/g, '') || 0)
    if (!Number.isFinite(qty) || qty <= 0) {
      return kind === 'CASH'
        ? `Dòng ${line}: vui lòng nhập số tiền lớn hơn 0.`
        : `Dòng ${line}: vui lòng nhập số lượng lớn hơn 0.`
    }
  }

  return ''
}

export function buildOnsiteDonationPayload(form, needOptions = []) {
  return {
    campaignId: form.campaignId,
    anonymous: false,
    donorName: form.donorName || '',
    donorPhone: normalizeVietnamPhone(form.donorPhone),
    message: form.note || '',
    items: (Array.isArray(form?.items) ? form.items : []).map((it) => ({
      needId: resolveNeedId(it, needOptions),
      kind: String(it.kind || 'ITEM').toUpperCase(),
      unit: it.unit || '',
      qty: Number(String(it.receivedQty ?? '').replace(/[^\d]/g, '') || 0),
      note: it.conditionNote || '',
    })),
  }
}
