export const STEPS = [
  ['Tài khoản + Xác minh', 'Thông tin cơ bản, CCCD & địa chỉ'],
  ['Kỹ năng', 'Khu vực & khả dụng'],
  ['Khẩn cấp', 'Liên hệ & cam kết'],
  ['Hoàn tất', 'Xem lại & gửi'],
]

export const STEP_CONTENT = {
  0: {
    title: 'Chào mừng bạn! Hãy bắt đầu bằng một vài thông tin cơ bản nhé.',
    desc: 'Mỗi thông tin bạn cung cấp sẽ giúp đội điều phối xác minh hồ sơ và phân công nhiệm vụ phù hợp, an toàn hơn.',
    boost: 'Kỹ năng của bạn có thể trở thành sự hỗ trợ rất cần thiết trong lúc khẩn cấp.',
  },
  1: {
    title: 'Bạn muốn đóng góp cho những hoạt động nào?',
    desc: 'Hãy chọn lĩnh vực bạn quan tâm, thời gian bạn rảnh và khu vực bạn có thể hỗ trợ để hệ thống gợi ý nhiệm vụ phù hợp nhất.',
    boost: 'Một khoảng thời gian nhỏ của bạn có thể tạo ra thay đổi lớn cho người cần giúp đỡ.',
    microcopy:
      'Bạn có thể cập nhật lại lịch rảnh bất cứ lúc nào, nên hãy chọn theo khả năng hiện tại của bạn.',
  },
  2: {
    title: 'Thông tin liên hệ khẩn cấp & cam kết an toàn.',
    desc: 'Hãy đảm bảo thông tin của bạn chính xác. Sau khi gửi, Admin sẽ xem xét hồ sơ và liên hệ nếu cần bổ sung.',
    boost: 'Cảm ơn bạn đã sẵn sàng tham gia một cách có trách nhiệm.',
    microcopy:
      'Cam kết này giúp bảo vệ bạn, người được hỗ trợ và toàn bộ đội cứu trợ trong quá trình tác nghiệp.',
  },
  3: {
    title: 'Kiểm tra lại một lần cuối trước khi gửi hồ sơ.',
    desc: 'Hãy đảm bảo thông tin của bạn chính xác. Sau khi gửi, Admin sẽ xem xét hồ sơ và liên hệ nếu cần bổ sung.',
    boost: 'Cảm ơn bạn đã sẵn sàng tham gia một cách có trách nhiệm.',
    microcopy:
      'Cam kết này giúp bảo vệ bạn, người được hỗ trợ và toàn bộ đội cứu trợ trong quá trình tác nghiệp.',
  },
}

export const SKILLS = {
  FIELD_VERIFY: 'Xác minh hiện trường',
  WAREHOUSE: 'Tiếp nhận/kiểm đếm hàng',
  DRIVER: 'Lái xe/vận chuyển',
  FIRST_AID: 'Sơ cứu cơ bản',
  COORDINATION: 'Điều phối đội hình',
  REPORTING: 'Lập biên bản/báo cáo',
  BOAT: 'Đi thuyền/vùng ngập',
  COOKING: 'Nấu ăn tập trung',
  OTHER: 'Khác',
}

export const AREAS = [
  'Huế',
  'Đà Nẵng',
  'Quảng Trị',
  'Quảng Nam',
  'Quảng Ngãi',
  'Quảng Bình',
  'Phú Yên',
  'Khác',
]

export const WEEK_DAYS = [
  'Thứ hai',
  'Thứ ba',
  'Thứ tư',
  'Thứ năm',
  'Thứ sáu',
  'Thứ bảy',
  'Chủ nhật',
]

export const TIME_SLOTS = ['Buổi sáng', 'Buổi chiều', 'Buổi tối', 'Cả ngày']

export const GPLX_OPTIONS = [
  ['NO', 'Không có'],
  ['A1', 'A1 - Xe máy'],
  ['B1', 'B1'],
  ['B2', 'B2 - xe tải nhẹ/ô tô'],
  ['C', 'C trở lên'],
]

export const AVAILABILITY_OPTIONS = [
  ['AVAILABLE', 'Sẵn sàng tham gia ngay'],
  ['BUSY', 'Chưa thể tham gia lúc này'],
  ['OFFLINE', 'Cần báo trước 1 ngày'],
]
