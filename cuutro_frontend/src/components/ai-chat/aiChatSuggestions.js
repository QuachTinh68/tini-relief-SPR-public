import { resolveAiChatRole } from '../../features/ai-chat/utils/resolveAiChatRole'

const BY_ROLE = {
  GUEST: [
    'Hệ thống có những vai trò nào?',
    'Chiến dịch FUNDRAISING_OPEN nghĩa là gì?',
    'Tôi chuyển khoản rồi nhưng chưa thấy cập nhật thì sao?',
    'Tôi có thể tạo yêu cầu cho người khác không?',
    'Trợ lý AI không tìm thấy thông tin thì phải làm sao?',
  ],
  USER: [
    'Tôi xem yêu cầu đã gửi ở đâu?',
    'Tôi cần bổ sung thông tin yêu cầu như thế nào?',
    'Tôi xem lịch sử đóng góp ở đâu?',
    'Đóng góp của tôi đang PLEDGED nghĩa là gì?',
    'Tôi muốn tạo yêu cầu đại diện thì cần nhập gì?',
  ],
  VOLUNTEER: [
    'Tôi cần xác minh hiện trường những gì?',
    'Tôi nhận ít hơn số lượng hiện vật cam kết thì nhập sao?',
    'Tôi có được từ chối hàng hư hỏng không?',
    'Tôi viết báo cáo chiến dịch như thế nào?',
    'Tôi cần lưu ý gì về an toàn?',
  ],
  ADMIN: [
    'Admin xử lý yêu cầu cứu trợ theo các bước nào?',
    'Khi nào chuyển yêu cầu thành chiến dịch?',
    'Admin xử lý giao dịch chưa khớp thế nào?',
    'Admin publish báo cáo chiến dịch như thế nào?',
    'Dashboard admin cần chú ý chỉ số nào?',
  ],
}

const PATH_OVERRIDES = [
  {
    test: (path) => path.includes('/hoi-dap-ai'),
    suggestions: [
      'Admin xử lý yêu cầu cứu trợ theo các bước nào?',
      'Admin xử lý giao dịch chưa khớp thế nào?',
      'Admin publish báo cáo chiến dịch như thế nào?',
      'Khi nào chuyển yêu cầu thành chiến dịch?',
      'Dashboard admin cần chú ý chỉ số nào?',
      'Đối soát sao kê ngân hàng thế nào?',
    ],
  },
  {
    test: (path) => path.includes('/relief-request'),
    suggestions: [
      'Trạng thái FIELD_VERIFYING nghĩa là gì?',
      'Làm sao tạo yêu cầu cho người khác?',
      'Tôi có thể sửa yêu cầu khi nào?',
    ],
  },
  {
    test: (path) => path.includes('/campaigns') || path.includes('/my-donations'),
    suggestions: [
      'Làm sao đóng góp tiền cho chiến dịch?',
      'Chuyển khoản sai nội dung thì làm gì?',
      'Chiến dịch đã đóng có đóng góp được không?',
    ],
  },
  {
    test: (path) => path.includes('/volunteer'),
    suggestions: [
      'Volunteer tiếp nhận hiện vật như thế nào?',
      'Quy trình xác minh yêu cầu hiện trường?',
      'Quy tắc an toàn cho tình nguyện viên?',
    ],
  },
  {
    test: (path) => path.includes('/admin'),
    suggestions: [
      'Admin xử lý yêu cầu cứu trợ các bước nào?',
      'Khi nào chuyển yêu cầu thành chiến dịch?',
      'Đối soát sao kê ngân hàng thế nào?',
    ],
  },
]

/**
 * @param {string} pathname
 * @param {object|null} authSession
 */
export function getSuggestionsForPath(pathname = '', authSession = null) {
  const path = String(pathname || '').toLowerCase()
  const role = resolveAiChatRole(authSession)

  for (const rule of PATH_OVERRIDES) {
    if (typeof rule.test === 'function' && rule.test(path)) {
      return rule.suggestions
    }
  }

  return BY_ROLE[role] || BY_ROLE.GUEST
}
