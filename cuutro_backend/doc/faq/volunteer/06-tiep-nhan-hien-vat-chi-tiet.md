---
title: "Volunteer tiếp nhận hiện vật"
source_type: "VOLUNTEER_GUIDE"
module: "RECEIVING"
role_scope: "VOLUNTEER"
version: 1
tags: ["volunteer", "tiep-nhan", "hien-vat", "diem-tap-ket", "dong-gop"]
---

# Volunteer tiếp nhận hiện vật

## Mục đích

Tài liệu này hướng dẫn tình nguyện viên tiếp nhận hiện vật do người ủng hộ mang đến điểm tập kết.

## Khi nào cần tiếp nhận hiện vật?

Tình nguyện viên tiếp nhận hiện vật khi:

- Người ủng hộ đã cam kết đóng góp hiện vật.
- Chiến dịch có nhu cầu nhận hàng.
- Điểm tập kết đã được chỉ định.
- Người ủng hộ mang hàng đến giao.
- Admin hoặc hệ thống phân công tình nguyện viên phụ trách tiếp nhận.

## Luồng tiếp nhận tổng quát

1. Volunteer đăng nhập hệ thống.
2. Mở danh sách nhiệm vụ hoặc danh sách đóng góp cần tiếp nhận.
3. Chọn chiến dịch liên quan.
4. Kiểm tra thông tin người đóng góp.
5. Đối chiếu hiện vật thực tế với cam kết.
6. Ghi nhận số lượng thực nhận.
7. Ghi nhận tình trạng hiện vật.
8. Xác nhận tiếp nhận.
9. Chờ admin xác nhận nếu quy trình yêu cầu.
10. Hiện vật được cập nhật vào tiến độ hoặc kho.

## Thông tin cần kiểm tra

Volunteer cần kiểm tra:

- Tên chiến dịch.
- Tên người đóng góp.
- Số điện thoại người đóng góp nếu có.
- Loại hiện vật.
- Số lượng đã cam kết.
- Đơn vị tính.
- Điểm tập kết.
- Thời gian giao nhận.
- Ghi chú của người đóng góp.

## Đối chiếu hiện vật

Khi người đóng góp mang hàng đến, volunteer cần đối chiếu:

- Hàng có đúng loại đã khai báo không.
- Số lượng thực tế có khớp không.
- Hàng có còn sử dụng được không.
- Hàng có hư hỏng, rách, bẩn, hết hạn hoặc thiếu phụ kiện không.
- Có cần phân loại lại không.

Ví dụ:

- Người dùng cam kết 20 thùng mì, thực nhận 18 thùng.
- Người dùng cam kết 50 chai nước, thực nhận đủ 50 chai.
- Người dùng mang quần áo cũ nhưng một phần không còn sử dụng được.
- Người dùng cam kết chăn màn nhưng thiếu túi đựng hoặc bị ẩm.

## Ghi nhận số lượng thực nhận

Volunteer cần nhập số lượng thực tế, không nhập theo số lượng cam kết nếu hàng giao khác thực tế.

Ví dụ:

- Cam kết: 100 kg gạo.
- Thực nhận: 80 kg gạo.
- Hệ thống nên ghi nhận 80 kg.

Nếu người đóng góp giao nhiều hơn cam kết, volunteer ghi nhận số lượng thực nhận và ghi chú rõ.

## Ghi nhận tình trạng hiện vật

Tình trạng hiện vật có thể ghi vào `condition_note`.

Ví dụ ghi chú:

- “Hàng còn nguyên thùng.”
- “Một số bao bị rách nhẹ.”
- “Quần áo đã qua sử dụng, cần phân loại.”
- “Thuốc còn hạn sử dụng đến 12/2026.”
- “Máy phát điện hoạt động bình thường, có dây nguồn.”
- “Thiếu 2 phụ kiện so với mô tả.”

## Trạng thái tiếp nhận

### RECEIVED_PENDING_CONFIRM

Volunteer đã tiếp nhận hàng nhưng chờ admin xác nhận.

### CONFIRMED

Admin hoặc hệ thống đã xác nhận hiện vật hợp lệ.

### REJECTED

Hiện vật bị từ chối do không phù hợp, sai thông tin hoặc không thể sử dụng.

## Khi nào từ chối tiếp nhận?

Volunteer nên báo admin hoặc từ chối tiếp nhận nếu:

- Hàng không đúng với mô tả.
- Hàng hư hỏng nghiêm trọng.
- Hàng đã hết hạn sử dụng.
- Hàng không phù hợp với nhu cầu chiến dịch.
- Người giao không cung cấp được thông tin cần thiết.
- Có dấu hiệu gian lận hoặc nguy hiểm.

## Lưu ý với tài sản cho mượn

Nếu hiện vật là tài sản cho mượn, volunteer cần ghi rõ:

- Tên tài sản.
- Tình trạng lúc nhận.
- Số serial hoặc mã nhận diện nếu có.
- Phụ kiện đi kèm.
- Người sở hữu.
- Thời gian dự kiến hoàn trả.
- Ghi chú tình trạng ban đầu.

Tài sản cho mượn cần theo dõi kỹ hơn hàng tặng thông thường.

## Sau khi tiếp nhận

Sau khi volunteer xác nhận tiếp nhận:

- Dữ liệu được lưu vào hệ thống.
- Admin có thể kiểm tra và xác nhận.
- Kho hoặc tồn kho có thể được cập nhật.
- Tiến độ đáp ứng nhu cầu của chiến dịch có thể thay đổi.
- Dữ liệu có thể được dùng trong báo cáo minh bạch.

## Câu hỏi thường gặp

### Tôi nhận ít hơn số lượng người dùng cam kết thì nhập thế nào?

Nhập số lượng thực nhận và ghi chú lý do nếu biết.

### Tôi có được tự ý từ chối hàng không?

Nếu hàng không phù hợp hoặc có vấn đề nghiêm trọng, volunteer nên ghi chú và báo admin. Tùy quy trình hệ thống, admin có thể là người quyết định cuối cùng.

### Người dùng giao hàng không có trong danh sách thì làm gì?

Không nên tự ghi nhận bừa. Volunteer nên báo admin để tạo hoặc kiểm tra khoản đóng góp tương ứng.

### Hiện vật đã tiếp nhận có tự động vào kho không?

Tùy cấu hình hệ thống. Một số luồng cần admin xác nhận trước khi cập nhật kho hoặc tiến độ chiến dịch.
