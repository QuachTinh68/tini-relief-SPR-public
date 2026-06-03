/**
 * Suy ra phạm vi gợi ý chat từ JWT session (khớp backend AiAccessScopeService).
 */
export function resolveAiChatRole(session) {
  const role = String(session?.user?.role || '').toUpperCase()
  if (role === 'ADMIN' || role === 'ROLE_ADMIN') return 'ADMIN'
  if (role === 'VOLUNTEER' || role === 'ROLE_VOLUNTEER') return 'VOLUNTEER'
  if (role === 'USER' || role === 'ROLE_USER') return 'USER'
  return 'GUEST'
}

export function welcomeMessageForRole(role) {
  switch (role) {
    case 'ADMIN':
      return 'Xin chào! Em là trợ lý AI TiNi Relief. Bạn đang đăng nhập quản trị — em có thể hướng dẫn duyệt yêu cầu, chiến dịch, đối soát và báo cáo. Bạn cần hỗ trợ gì?'
    case 'VOLUNTEER':
      return 'Xin chào! Em là trợ lý AI TiNi Relief. Bạn đang đăng nhập tình nguyện viên — em có thể hướng dẫn xác minh hiện trường, tiếp nhận hiện vật và báo cáo. Bạn cần hỗ trợ gì?'
    case 'USER':
      return 'Xin chào! Em là trợ lý AI TiNi Relief. Bạn đã đăng nhập — em có thể hướng dẫn yêu cầu cứu trợ, đóng góp và theo dõi tiến độ. Bạn cần hỗ trợ gì?'
    default:
      return 'Xin chào! Em là trợ lý AI TiNi Relief. Em trả lời theo tài liệu công khai — đăng nhập để xem thêm hướng dẫn theo vai trò của bạn. Bạn cần hỗ trợ gì?'
  }
}
