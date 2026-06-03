---
title: "Quy trình đóng góp tiền"
source_type: "USER_GUIDE"
module: "DONATION"
role_scope: "PUBLIC"
version: 1
tags: ["dong-gop", "tien-mat", "chuyen-khoan", "sao-ke", "minh-bach"]
---

# Quy trình đóng góp tiền

## Mục đích

Tài liệu này hướng dẫn người dùng đóng góp tiền cho một chiến dịch cứu trợ và giải thích cách hệ thống xác nhận giao dịch thông qua sao kê ngân hàng.

## Điều kiện đóng góp tiền

Người dùng chỉ nên đóng góp tiền khi chiến dịch đang ở trạng thái:

- `FUNDRAISING_OPEN`

Nếu chiến dịch đã đóng hoặc chưa mở gây quỹ, hệ thống có thể không cho tạo đóng góp mới.

## Luồng đóng góp tiền

1. Người dùng mở trang chi tiết chiến dịch.
2. Chọn hình thức đóng góp tiền.
3. Nhập số tiền muốn đóng góp.
4. Hệ thống tạo một khoản đóng góp với mã tham chiếu.
5. Người dùng chuyển khoản theo thông tin hiển thị.
6. Hệ thống đồng bộ sao kê ngân hàng.
7. Hệ thống khớp giao dịch theo mã tham chiếu hoặc thông tin liên quan.
8. Khoản đóng góp được xác nhận.
9. Tiến độ gây quỹ của chiến dịch được cập nhật.

## Thông tin chuyển khoản

Khi chuyển khoản, người đóng góp cần chú ý:

- Chuyển đúng số tài khoản nhận.
- Nhập đúng số tiền.
- Nhập đúng nội dung chuyển khoản.
- Không sửa hoặc xoá mã tham chiếu nếu hệ thống cung cấp.
- Lưu lại biên lai nếu cần đối soát thủ công.

## Mã tham chiếu chuyển khoản

Mã tham chiếu giúp hệ thống nhận biết giao dịch thuộc về khoản đóng góp nào.

Ví dụ nội dung chuyển khoản:

- `TINIRELIEF DG12345`
- `UNG HO CHIEN DICH ABC DG12345`
- `CUU TRO LUT DG12345`

Nếu nhập sai mã tham chiếu, hệ thống có thể không tự khớp được giao dịch.

## Trạng thái đóng góp tiền

### PLEDGED

Người dùng đã cam kết đóng góp nhưng hệ thống chưa xác nhận nhận tiền.

### PAID_PENDING_CONFIRM

Người dùng đã báo đã chuyển khoản hoặc hệ thống đang chờ xác nhận giao dịch.

### CONFIRMED

Khoản tiền đã được xác nhận thành công.

Khi đóng góp chuyển sang `CONFIRMED`:

- Số tiền được tính vào tiến độ chiến dịch.
- Admin có thể dùng dữ liệu này để báo cáo.
- Người dùng có thể xem lịch sử đóng góp.

### NEED_MORE_INFO

Khoản đóng góp cần bổ sung thông tin.

Trường hợp thường gặp:

- Chuyển khoản sai nội dung.
- Số tiền không khớp.
- Không tìm thấy giao dịch trong sao kê.
- Người dùng cần cung cấp biên lai.

### REJECTED

Khoản đóng góp bị từ chối do không đủ căn cứ xác nhận.

### CANCELLED

Người dùng hoặc hệ thống hủy cam kết đóng góp.

## Sao kê ngân hàng và đối soát

Hệ thống có thể đồng bộ sao kê ngân hàng từ nguồn bên ngoài.

Khi có giao dịch mới, hệ thống kiểm tra:

- Số tiền.
- Nội dung chuyển khoản.
- Mã tham chiếu.
- Thời điểm giao dịch.
- Tên người chuyển nếu có.

Nếu khớp, giao dịch tiền được xác nhận tự động.

Nếu không khớp, admin có thể xử lý thủ công.

## Chuyển khoản sai nội dung thì làm gì?

Người dùng nên:

1. Chụp lại biên lai chuyển khoản.
2. Liên hệ admin hoặc gửi thông tin bổ sung nếu hệ thống hỗ trợ.
3. Cung cấp thời gian chuyển khoản, số tiền, tên người chuyển.
4. Chờ admin kiểm tra sao kê.

Không nên tạo nhiều khoản đóng góp mới cho cùng một giao dịch nếu đã chuyển tiền.

## Khi nào tiền được tính vào chiến dịch?

Tiền chỉ nên được tính vào tiến độ chiến dịch khi giao dịch đã được xác nhận.

Các khoản mới cam kết nhưng chưa xác nhận không nên tính vào tổng tiền thực nhận.

## Minh bạch đóng góp

Hệ thống ghi nhận:

- Chiến dịch nhận đóng góp.
- Người đóng góp hoặc tên hiển thị.
- Số tiền.
- Trạng thái thanh toán.
- Thời điểm xác nhận.
- Mã tham chiếu ngân hàng nếu có.

Người đóng góp có thể chọn ẩn danh nếu hệ thống hỗ trợ.

## Câu hỏi thường gặp

### Chiến dịch đã đóng có đóng góp được không?

Không. Chiến dịch đã đóng gây quỹ thường không nhận đóng góp mới.

### Tôi đã chuyển khoản nhưng chưa thấy cập nhật?

Có thể hệ thống chưa đồng bộ sao kê hoặc giao dịch chưa khớp mã tham chiếu. Bạn nên chờ thêm hoặc liên hệ admin.

### Tôi có thể đóng góp ẩn danh không?

Có thể nếu hệ thống hỗ trợ tùy chọn ẩn danh khi tạo đóng góp.

### Tôi chuyển khoản nhiều hơn số tiền đã nhập thì sao?

Admin cần kiểm tra và xử lý theo sao kê thực tế. Bạn nên liên hệ admin để được xác nhận đúng.
