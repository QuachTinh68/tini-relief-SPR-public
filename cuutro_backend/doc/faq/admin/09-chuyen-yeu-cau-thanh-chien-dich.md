---
title: "Chuyển yêu cầu cứu trợ thành chiến dịch"
source_type: "ADMIN_GUIDE"
module: "CAMPAIGN"
role_scope: "ADMIN"
version: 1
tags: ["chien-dich", "yeu-cau-cuu-tro", "admin", "fundraising"]
---

# Chuyển yêu cầu cứu trợ thành chiến dịch

## Mục đích

Tài liệu này mô tả quy trình admin chuyển một yêu cầu cứu trợ đã xác minh thành chiến dịch cứu trợ hoặc chiến dịch gây quỹ công khai.

## Điều kiện chuyển thành chiến dịch

Một yêu cầu chỉ nên được chuyển thành chiến dịch khi:

- Yêu cầu đã được xác minh.
- Trạng thái yêu cầu là `VERIFIED`.
- Thông tin người được hỗ trợ rõ ràng.
- Nhu cầu hỗ trợ cụ thể.
- Có địa điểm hoặc khu vực cứu trợ.
- Admin xác định cần huy động nguồn lực từ cộng đồng.

Không nên tạo chiến dịch khi:

- Yêu cầu chưa xác minh.
- Thông tin còn mơ hồ.
- Yêu cầu bị trùng.
- Không liên hệ được người cần hỗ trợ.
- Nhu cầu đã được xử lý xong bằng nguồn lực nội bộ.

## Luồng tổng quát

1. Admin mở chi tiết yêu cầu đã xác minh.
2. Kiểm tra lại thông tin yêu cầu.
3. Chọn chức năng tạo chiến dịch.
4. Nhập thông tin chiến dịch.
5. Thiết lập nhu cầu hỗ trợ.
6. Thiết lập điểm tập kết hoặc điểm cứu trợ.
7. Lưu chiến dịch ở trạng thái chờ mở.
8. Mở gây quỹ khi đã sẵn sàng.
9. Gửi thông báo mở chiến dịch nếu cần.

## Thông tin cần có khi tạo chiến dịch

### Tên chiến dịch

Tên chiến dịch nên ngắn gọn, rõ đối tượng và địa điểm.

Ví dụ:

- “Hỗ trợ khẩn cấp hộ dân bị hỏa hoạn tại phường An Cựu”
- “Cứu trợ người dân vùng lũ xã Phú Hồ”
- “Hỗ trợ nhu yếu phẩm cho 20 hộ dân bị cô lập”

### Mô tả chiến dịch

Mô tả nên gồm:

- Sự cố xảy ra.
- Ai là người hoặc nhóm được hỗ trợ.
- Mức độ ảnh hưởng.
- Nhu cầu cần hỗ trợ.
- Cách cộng đồng có thể đóng góp.
- Cam kết minh bạch.

Không nên đưa thông tin quá riêng tư của người được hỗ trợ.

### Thời gian gây quỹ

Admin cần xác định:

- Ngày bắt đầu gây quỹ.
- Ngày kết thúc gây quỹ.
- Có mở ngay hay chờ kiểm tra thêm.

Nếu là cứu trợ khẩn cấp, thời gian gây quỹ nên ngắn và rõ ràng.

### Mục tiêu hỗ trợ

Chiến dịch có thể có một hoặc nhiều loại nhu cầu:

- Tiền mặt.
- Thực phẩm.
- Nước sạch.
- Thuốc men.
- Quần áo.
- Vật dụng thiết yếu.
- Phương tiện.
- Nhân lực tình nguyện.
- Tài sản cho mượn.

## Trạng thái chiến dịch

### DRAFT

Chiến dịch đang được soạn, chưa sẵn sàng công khai.

### READY

Chiến dịch đã đủ thông tin nhưng chưa mở gây quỹ.

### FUNDRAISING_OPEN

Chiến dịch đang mở gây quỹ và nhận đóng góp.

### FUNDRAISING_CLOSED

Chiến dịch đã đóng nhận đóng góp mới.

### OPERATING

Chiến dịch đang trong giai đoạn điều phối, mua hàng, vận chuyển hoặc trao hỗ trợ.

### CLOSED

Chiến dịch đã kết thúc.

### ARCHIVED

Chiến dịch được lưu trữ, không còn hiển thị chính trong hệ thống.

## Mở chiến dịch gây quỹ

Admin chỉ nên mở chiến dịch khi:

- Tên và mô tả đã rõ.
- Nhu cầu đã được nhập.
- Thông tin ngân hàng/quyên góp đã sẵn sàng.
- Điểm tập kết đã được xác định nếu có nhận hiện vật.
- Nội dung công khai không lộ dữ liệu nhạy cảm.
- Ảnh bìa hoặc minh chứng phù hợp.

Khi mở gây quỹ, trạng thái chuyển sang `FUNDRAISING_OPEN`.

## Gửi thông báo mở chiến dịch

Sau khi mở chiến dịch, hệ thống có thể gửi thông báo đến người dùng hoặc tình nguyện viên.

Thông báo nên có:

- Tên chiến dịch.
- Mô tả ngắn.
- Nhu cầu cần hỗ trợ.
- Link xem chi tiết.
- Lời kêu gọi đóng góp.
- Thời gian gây quỹ.

## Sau khi tạo chiến dịch

Admin cần theo dõi:

- Số tiền đã đóng góp.
- Số lượt đóng góp.
- Hiện vật đã cam kết.
- Hiện vật đã tiếp nhận.
- Tiến độ hoàn thành nhu cầu.
- Báo cáo từ tình nguyện viên.
- Chi phí và minh bạch tài chính.

## Câu hỏi thường gặp

### Có thể tạo nhiều chiến dịch từ một yêu cầu không?

Thông thường không nên. Một yêu cầu nên tương ứng với một chiến dịch chính để tránh phân tán đóng góp và gây nhầm lẫn.

### Có thể tạo chiến dịch mà không có yêu cầu cứu trợ không?

Có thể, nếu đó là quỹ chung hoặc chiến dịch chủ động do admin tạo, ví dụ quỹ duy trì hoạt động và cứu trợ khẩn cấp.

### Chiến dịch chưa mở có hiển thị công khai không?

Chiến dịch chưa mở thường không nên hiển thị công khai cho người dùng thường. Admin có thể xem và chỉnh sửa trước khi mở.
