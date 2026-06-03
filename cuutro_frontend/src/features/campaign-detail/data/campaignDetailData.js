export const CONFIG = {
  bankId: 'ICB',
  bankName: 'VietinBank',
  accountNo: '107877010968',
  accountName: 'TRAN DUONG QUACH TINH',
  template: 'compact2',
}

/**
 * Giới hạn tệp đính kèm đăng ký phương tiện (phía trình duyệt).
 * Backend hiện chỉ nhận JSON và ghi tên tệp vào trường message — không upload binary.
 */
export const VEHICLE_ATTACHMENT_LIMITS = {
  maxFiles: 10,
  maxBytesPerFile: 5 * 1024 * 1024,
}

export const CAMPAIGN = {
  title:
    'Chiến dịch cứu trợ lũ khẩn cấp cho vùng cô lập: tiền mặt, gạo và thuyền máy',
  subtitle:
    'Chiến dịch được chia thành từng hạng mục cụ thể để người ủng hộ có thể chọn đúng phần cần hỗ trợ: 100 triệu tiền mặt khẩn cấp, 50 tấn gạo cứu trợ và 5 thuyền máy tiếp cận vùng bị chia cắt.',
  heroImage:
    'https://images.unsplash.com/photo-1527631746610-bca00a040d60?auto=format&fit=crop&w=1200&q=80',
  metrics: [
    { label: 'Mục tiêu tổng', value: '850.000.000 đ', icon: 'target' },
    { label: 'Đã tiếp nhận', value: '318.000.000 đ', icon: 'raised' },
    { label: 'Thời gian còn lại', value: '12 ngày', icon: 'time' },
    { label: 'Lượt đóng góp', value: '426', icon: 'supporters' },
  ],
  progress: {
    percent: 37.4,
    value: '318.000.000 / 850.000.000 đ',
    note: 'Ưu tiên trong 5 ngày tới là hoàn tất phần tiền mặt khẩn cấp và đủ 5 thuyền máy để chuyển gạo vào vùng đang bị chia cắt.',
  },
  budgetItems: [
    {
      label: 'Tiền mặt khẩn cấp',
      target: '100.000.000 đ',
      received: '42.000.000 đ',
      detail: 'Chi cho thuốc men, nước uống, trung chuyển và ứng phó phát sinh.',
    },
    {
      label: 'Gạo cứu trợ 50 tấn',
      target: '50 tấn',
      received: '18 tấn',
      detail: 'Quy đổi theo kế hoạch phát cho các hộ dân trong 10 ngày đầu.',
    },
    {
      label: '5 thuyền máy',
      target: '5 chiếc',
      received: '2 chiếc',
      detail: 'Bao gồm thuyền trực tiếp và kinh phí vận hành thuyền cứu trợ.',
    },
  ],
}

export const NEEDS = [
  {
    title: 'Tiền mặt khẩn cấp',
    subtitle: 'Tổng nhu cầu: 100.000.000 đ · cho chi phí ứng cứu, thuốc men và trung chuyển',
    percent: '42%',
    width: '42%',
    total: 'Tổng: 100.000.000 đ',
    actual: 'Đã tiếp nhận: 42.000.000 đ',
    remaining: 'Còn thiếu: 50.000.000 đ',
    actions: [
      { label: 'Ủng hộ tiền mặt', mode: 'cash', preset: 'Ho tro tien mat khan cap', tone: 'soft' },
    ],
  },
  {
    title: 'Gạo cứu trợ',
    subtitle: 'Tổng nhu cầu: 50 tấn · phát theo suất hộ gia đình tại điểm ngập sâu',
    percent: '48%',
    width: '48%',
    total: 'Tổng: 50.000 kg',
    actual: 'Thực nhận: 18.000 kg',
    registered: 'Đã đăng ký: 6.000 kg',
    remaining: 'Còn mở: 26.000 kg',
    actions: [
      { label: 'Đóng góp gạo', mode: 'goods', preset: 'Gao', tone: 'soft' },
    ],
  },
  {
    title: 'Thuyền máy cứu trợ',
    subtitle: 'Tổng nhu cầu: 5 chiếc · tiếp cận điểm cô lập và vận chuyển hàng vào sâu',
    percent: '60%',
    width: '60%',
    total: 'Tổng: 5 chiếc',
    actual: 'Thực nhận: 2 chiếc',
    registered: 'Đã đăng ký: 1 chiếc',
    remaining: 'Còn mở: 2 chiếc',
    actions: [
      { label: 'Đăng ký thuyền', mode: 'vehicle', preset: 'Thuyen may', tone: 'soft' },
    ],
  },
]

export const STORY_PARAGRAPHS = [
  'Nhiều xã vùng trũng đang bị cô lập sau mưa lớn kéo dài. Có nơi nước ngập sâu, đường bộ chia cắt, người dân phải chờ hỗ trợ qua đường thủy. Nếu thiếu thuyền máy, ghe nhỏ và lực lượng vận chuyển phối hợp, hàng cứu trợ dù có sẵn cũng không thể đến đúng điểm cần.',
  'Vì vậy chiến dịch này không chỉ nhận tiền mặt mà còn tiếp nhận hiện vật, phương tiện và nguồn lực hỗ trợ. Mục tiêu là để người ủng hộ nhìn thấy chính xác chiến dịch đang thiếu gì ở thời điểm hiện tại và đóng góp đúng phần mình có thể hỗ trợ.',
  'Phiên bản React này giữ nguyên tinh thần của trang mẫu nhưng đồng bộ với màu sắc, thanh menu nổi và footer hiện có của website để trải nghiệm thống nhất hơn khi điều hướng giữa các trang.',
]

export const UPDATES = [
  {
    title: 'Hoàn tất đợt ứng cứu đầu tiên tại 3 xã bị chia cắt',
    meta: '08/10/2025 · 2 thuyền máy, 7 tấn gạo, 96 hộ dân',
  },
  {
    title: 'Xác nhận thiếu thêm 2 thuyền và 26 tấn gạo',
    meta: '07/10/2025 · cập nhật sau khi rà soát nhu cầu thực địa',
  },
]

export const DONORS = [
  { title: 'Nguyễn Văn A · 5.000.000 đ', meta: 'Ủng hộ tiền mặt khẩn cấp' },
  { title: 'Nhóm thiện nguyện B · 3.000 kg gạo', meta: 'Đóng góp gạo cứu trợ' },
  { title: 'Doanh nghiệp D · 1 thuyền máy', meta: 'Đăng ký hỗ trợ phương tiện' },
]

export const GOODS_RESOURCES = [
  {
    preset: 'Gao',
    label: 'Gạo cứu trợ',
    unit: 'kg',
    total: 'Tổng 50.000 kg',
    actual: 'Thực nhận 18.000 kg',
    registered: 'Đăng ký 6.000 kg',
    remaining: 'Còn mở 26.000 kg',
    qty: 100,
  },
]

export const VEHICLE_RESOURCES = [
  {
    preset: 'Thuyen may',
    label: 'Thuyền máy',
    unit: 'chiếc',
    total: 'Tổng 5 chiếc',
    actual: 'Thực nhận 2 chiếc',
    registered: 'Đăng ký 1 chiếc',
    remaining: 'Còn mở 2 chiếc',
    qty: 1,
  },
]

export const DONATION_MODES = [
  { key: 'cash', label: 'Tiền mặt' },
  { key: 'goods', label: 'Gạo' },
  { key: 'vehicle', label: 'Phương tiện' },
]

export const CASH_OPTIONS = [
  { value: 'Ho tro tien mat khan cap', label: 'Tiền mặt khẩn cấp' },
  { value: 'Mua gao cuu tro', label: 'Mua gạo cứu trợ' },
  { value: 'Van hanh thuyen cuu tro', label: 'Vận hành thuyền cứu trợ' },
]
