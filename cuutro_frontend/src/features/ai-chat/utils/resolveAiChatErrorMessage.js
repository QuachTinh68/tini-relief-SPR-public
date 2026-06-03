/**
 * Chuyển lỗi kỹ thuật (JSON Gemini, HTTP raw…) thành thông báo thân thiện cho người dùng.
 */
export function resolveAiChatErrorMessage(error, httpStatus) {
  const raw = error instanceof Error ? error.message : String(error || '')
  const text = raw.trim()

  if (!text) {
    return defaultByStatus(httpStatus)
  }

  if (looksLikeRawTechnicalPayload(text)) {
    return inferFromTechnicalText(text, httpStatus)
  }

  if (isAlreadyFriendlyVietnamese(text)) {
    return text
  }

  return inferFromTechnicalText(text, httpStatus)
}

function looksLikeRawTechnicalPayload(text) {
  const lower = text.toLowerCase()
  return (
    text.startsWith('{')
    || text.startsWith('[')
    || lower.includes('gemini api')
    || lower.includes('generativelanguage.googleapis.com')
    || lower.includes('"error"')
    || lower.includes('statuscode')
    || /\(\d{3}\)/.test(text)
    || lower.includes('bad_gateway')
    || lower.includes('service unavailable')
  )
}

function isAlreadyFriendlyVietnamese(text) {
  if (text.length > 280) return false
  const lower = text.toLowerCase()
  const friendlyStarts = [
    'hệ thống',
    'trợ lý',
    'không thể',
    'vui lòng',
    'phiên đăng',
    'bạn không',
    'em chưa',
    'rất tiếc',
  ]
  return friendlyStarts.some((prefix) => lower.startsWith(prefix))
}

function inferFromTechnicalText(text, httpStatus) {
  const lower = text.toLowerCase()

  if (httpStatus === 429 || lower.includes('429') || lower.includes('rate limit') || lower.includes('giới hạn tần suất')) {
    return 'Hệ thống đang xử lý nhiều câu hỏi cùng lúc. Bạn vui lòng đợi vài phút rồi thử lại nhé!'
  }

  if (
    httpStatus === 503
    || httpStatus === 502
    || httpStatus === 504
    || lower.includes('503')
    || lower.includes('502')
    || lower.includes('504')
    || lower.includes('overloaded')
    || lower.includes('unavailable')
  ) {
    return 'Hệ thống hiện đang quá tải do lượng truy cập cao. Bạn vui lòng thử lại sau ít phút nhé!'
  }

  if (httpStatus >= 500 || lower.includes('500') || lower.includes('bad gateway')) {
    return 'Trợ lý AI đang gặp sự cố kỹ thuật. Bạn vui lòng thử lại sau ít phút.'
  }

  if (lower.includes('failed to fetch') || lower.includes('network') || lower.includes('kết nối')) {
    return 'Không thể kết nối đến máy chủ. Vui lòng kiểm tra mạng và thử lại.'
  }

  if (httpStatus === 401 || lower.includes('401') || lower.includes('hết hạn')) {
    return 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại nếu cần hỗ trợ theo vai trò.'
  }

  return defaultByStatus(httpStatus)
}

function defaultByStatus(httpStatus) {
  if (httpStatus === 429) {
    return 'Hệ thống đang xử lý nhiều câu hỏi cùng lúc. Bạn vui lòng đợi vài phút rồi thử lại nhé!'
  }
  if (httpStatus >= 500) {
    return 'Hệ thống hiện đang quá tải. Bạn vui lòng thử lại sau ít phút nhé!'
  }
  return 'Không thể gửi câu hỏi lúc này. Bạn vui lòng thử lại sau.'
}
