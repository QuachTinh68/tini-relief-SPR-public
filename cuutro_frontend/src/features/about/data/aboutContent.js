export const ABOUT_API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080'

export const HERO_VALUE_PILLS = [
  { icon: 'fa-solid fa-shield-heart', label: 'Minh bạch' },
  { icon: 'fa-solid fa-bolt', label: 'Kịp thời' },
  { icon: 'fa-solid fa-hands-holding-child', label: 'Nhân văn' },
]

export const HERO_CAROUSEL_SLIDES = [
  {
    number: '01',
    text: 'Nền tảng tích hợp xuyên suốt từ yêu cầu cứu trợ đến báo cáo tổng kết.',
  },
  {
    number: '02',
    text: 'Đóng góp đa hình thức — tiền, hiện vật và tài sản theo từng hạng mục chiến dịch.',
  },
  {
    number: '03',
    text: 'Báo cáo có truy vết — tiến độ, minh chứng và lịch sử xử lý được lưu đầy đủ.',
  },
]

export const VISION_CARDS = [
  {
    icon: 'fa-solid fa-eye',
    title: 'Tầm nhìn',
    text: 'Trở thành nền tảng hỗ trợ quản lý cứu trợ cộng đồng rõ ràng, dễ sử dụng và có khả năng mở rộng theo nhu cầu địa phương.',
  },
  {
    icon: 'fa-solid fa-bullseye',
    title: 'Sứ mệnh',
    text: 'Ứng dụng công nghệ để kết nối đúng nhu cầu, đúng nguồn lực và đúng thời điểm trong các hoạt động thiện nguyện.',
  },
  {
    icon: 'fa-solid fa-scale-balanced',
    title: 'Nguyên tắc',
    text: 'Minh bạch, trách nhiệm, tôn trọng dữ liệu cá nhân và duy trì dấu vết kiểm tra cho các nghiệp vụ quan trọng.',
  },
  {
    icon: 'fa-solid fa-seedling',
    title: 'Giá trị',
    text: 'Mỗi đóng góp được ghi nhận rõ ràng và mỗi yêu cầu hỗ trợ có cơ hội được xử lý bằng quy trình nhất quán hơn.',
  },
]

export const DIFFERENCE_CARDS = [
  {
    tone: 1,
    icon: 'fa-solid fa-file-circle-check',
    title: 'Yêu cầu có xác minh',
    text: 'Tiếp nhận yêu cầu theo địa bàn, phân loại mức độ khẩn cấp và hỗ trợ tình nguyện viên bổ sung minh chứng hiện trường.',
  },
  {
    tone: 2,
    icon: 'fa-solid fa-hand-holding-heart',
    title: 'Đóng góp đa hình thức',
    text: 'Ghi nhận tiền, hiện vật và tài sản cho mượn theo từng hạng mục, thay vì chỉ theo dõi một con số tổng quát.',
  },
  {
    tone: 3,
    icon: 'fa-solid fa-warehouse',
    title: 'Điều phối tập trung',
    text: 'Liên kết chiến dịch với điểm tập kết, điểm cứu trợ và lực lượng tình nguyện viên để tổ chức tiếp nhận rõ ràng hơn.',
  },
  {
    tone: 4,
    icon: 'fa-solid fa-chart-line',
    title: 'Báo cáo có truy vết',
    text: 'Theo dõi tiến độ, lưu lịch sử thao tác và tổng hợp dữ liệu phục vụ báo cáo chiến dịch sau khi kết thúc.',
  },
]

export const WORKFLOW_STEPS = [
  {
    icon: 'fa-solid fa-paper-plane',
    title: '1. Gửi yêu cầu',
    text: 'Người dùng khai báo tình huống, vị trí và nhu cầu hỗ trợ.',
  },
  {
    icon: 'fa-solid fa-magnifying-glass-location',
    title: '2. Xác minh',
    text: 'Admin và Volunteer phối hợp kiểm chứng thông tin theo địa bàn.',
  },
  {
    icon: 'fa-solid fa-bullhorn',
    title: '3. Mở chiến dịch',
    text: 'Thiết lập mục tiêu, hạng mục và điểm tiếp nhận phù hợp.',
  },
  {
    icon: 'fa-solid fa-truck-ramp-box',
    title: '4. Điều phối',
    text: 'Ghi nhận đóng góp, tiếp nhận hiện vật và cập nhật tiến độ.',
  },
  {
    icon: 'fa-solid fa-chart-pie',
    title: '5. Báo cáo',
    text: 'Tổng hợp kết quả, minh chứng và dấu vết xử lý của chiến dịch.',
  },
]

export const ECOSYSTEM_ITEMS = [
  {
    icon: 'fa-solid fa-house-chimney-user',
    title: 'Người cần hỗ trợ',
    text: 'Gửi yêu cầu, bổ sung thông tin và theo dõi trạng thái xử lý.',
    roleClass: 'r1',
    roleCode: 'BENEFICIARY',
  },
  {
    icon: 'fa-solid fa-heart',
    title: 'Nhà hảo tâm',
    text: 'Khám phá chiến dịch, lựa chọn hình thức đóng góp và theo dõi tiến độ.',
    roleClass: 'r2',
    roleCode: 'DONOR',
  },
  {
    icon: 'fa-solid fa-user-group',
    title: 'Tình nguyện viên',
    text: 'Xác minh hiện trường, tiếp nhận hiện vật và cập nhật báo cáo nhiệm vụ.',
    roleClass: 'r3',
    roleCode: 'VOLUNTEER',
  },
  {
    icon: 'fa-solid fa-sliders',
    title: 'Đơn vị điều phối',
    text: 'Quản lý chiến dịch, phân công nguồn lực và tổng hợp báo cáo.',
    roleClass: 'r4',
    roleCode: 'COORDINATOR',
  },
]

export const READINESS_CHECKLIST = [
  'Thử nghiệm trong chương trình thiện nguyện của trường học, câu lạc bộ hoặc đoàn thể.',
  'Hoàn thiện quy trình xác minh và phân quyền theo vai trò vận hành thực tế.',
  'Tích hợp thêm thông báo đa kênh, cổng thanh toán và cơ chế giám sát hệ thống.',
  'Mở rộng khả năng hỗ trợ hiện trường và báo cáo sau chiến dịch.',
]

export const METRIC_LABELS = [
  'Hình thức đóng góp chính',
  'Nhóm vai trò phối hợp',
  'Bước trong luồng vận hành',
]

export const READINESS_METRIC_VALUES = [3, 4, 5]
