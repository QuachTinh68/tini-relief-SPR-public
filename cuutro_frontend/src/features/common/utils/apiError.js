function pickFirstValidationMessage(errors) {
  if (!errors || typeof errors !== 'object') return ''
  const first = Object.values(errors).find((value) => typeof value === 'string' && value.trim())
  return first || ''
}

function normalizeSqlErrorMessage(message) {
  const text = String(message || '')
  if (text.toLowerCase().includes('numeric field overflow')) {
    return 'Số lượng hoặc số tiền nhu cầu vượt quá giới hạn cho phép. Vui lòng kiểm tra lại.'
  }
  return text
}

export async function parseBackendErrorMessage(response) {
  try {
    const payload = await response.json()

    if (payload?.message && typeof payload.message === 'string') {
      return normalizeSqlErrorMessage(payload.message)
    }

    const validationMsg = pickFirstValidationMessage(payload?.errors)
    if (validationMsg) return validationMsg

    if (payload?.error && typeof payload.error === 'string') {
      return payload.error
    }
  } catch {
    // Ignore parse error and fallback below.
  }

  if (response.status >= 500) return 'Hệ thống đang bận. Vui lòng thử lại sau.'
  if (response.status === 401) return 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.'
  if (response.status === 403) return 'Bạn không có quyền thực hiện thao tác này.'
  if (response.status === 404) return 'Không tìm thấy dữ liệu yêu cầu.'

  return `Yêu cầu thất bại (${response.status})`
}

export function resolveClientErrorMessage(error, fallbackMessage) {
  if (error instanceof Error && error.message?.trim()) {
    return normalizeSqlErrorMessage(error.message)
  }
  return fallbackMessage
}
