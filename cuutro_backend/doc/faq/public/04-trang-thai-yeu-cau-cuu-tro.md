---
title: "Trạng thái yêu cầu cứu trợ"
source_type: "USER_GUIDE"
module: "RELIEF_REQUEST"
role_scope: "PUBLIC"
version: 1
tags: ["yeu-cau-cuu-tro", "trang-thai", "workflow", "xac-minh"]
---

# Trạng thái yêu cầu cứu trợ

## Mục đích

Tài liệu này giải thích các trạng thái của một yêu cầu cứu trợ trong hệ thống. Người dùng, tình nguyện viên và quản trị viên có thể dựa vào trạng thái để biết yêu cầu đang ở bước nào, ai đang xử lý và bước tiếp theo là gì.

## Các trạng thái chính

### SUBMITTED — Đã gửi yêu cầu

Yêu cầu đã được người dùng gửi lên hệ thống.

Ở trạng thái này:

- Yêu cầu đã có tiêu đề, mô tả, địa điểm, thông tin liên hệ và nhu cầu hỗ trợ.
- Admin chưa xử lý hoặc mới tiếp nhận sơ bộ.
- Người gửi có thể theo dõi yêu cầu trong mục “Yêu cầu của tôi”.
- Nếu thông tin còn thiếu, admin có thể yêu cầu bổ sung.

Người dùng nên làm gì:

- Kiểm tra lại thông tin liên hệ.
- Bổ sung ảnh hoặc tài liệu minh chứng nếu có.
- Theo dõi trạng thái trên hệ thống.

---

### TRIAGE_PENDING — Chờ phân loại

Yêu cầu đang được admin xem xét để phân loại mức độ ưu tiên.

Admin thường kiểm tra:

- Mức độ khẩn cấp.
- Số người bị ảnh hưởng.
- Địa điểm xảy ra sự cố.
- Loại nhu cầu: tiền, thực phẩm, y tế, phương tiện, nhân lực.
- Có trùng với yêu cầu khác hay không.

Kết quả sau bước này có thể là:

- Chuyển sang xác minh hiện trường.
- Yêu cầu người gửi bổ sung thông tin.
- Từ chối nếu không hợp lệ.
- Gộp với yêu cầu trùng lặp nếu cùng địa điểm/sự cố.

---

### NEED_MORE_INFO — Cần bổ sung thông tin

Admin cần người gửi bổ sung thêm dữ liệu trước khi xử lý tiếp.

Các thông tin thường cần bổ sung:

- Địa chỉ chi tiết hơn.
- Số điện thoại liên hệ.
- Ảnh hiện trường.
- Giấy tờ hoặc tài liệu chứng minh hoàn cảnh.
- Số người bị ảnh hưởng.
- Danh sách nhu cầu cụ thể.

Người dùng cần làm gì:

1. Mở lại yêu cầu trong mục “Yêu cầu của tôi”.
2. Đọc ghi chú của admin.
3. Bổ sung thông tin còn thiếu.
4. Gửi cập nhật để admin xem xét lại.

Lưu ý:

- Nếu không bổ sung thông tin, yêu cầu có thể bị chậm xử lý.
- Không nên gửi thông tin nhạy cảm không cần thiết như CCCD đầy đủ, tài khoản ngân hàng cá nhân hoặc giấy tờ riêng tư nếu hệ thống không yêu cầu.

---

### FIELD_VERIFYING — Đang xác minh hiện trường

Yêu cầu đang được tình nguyện viên hoặc người được phân công xác minh ngoài thực tế.

Tình nguyện viên có thể kiểm tra:

- Địa điểm có đúng như mô tả không.
- Số người bị ảnh hưởng có phù hợp không.
- Mức độ khẩn cấp thực tế.
- Nhu cầu có đúng và cần thiết không.
- Có cần mở chiến dịch cứu trợ hay không.

Ở trạng thái này:

- Người dùng thường không được thay đổi toàn bộ nội dung yêu cầu.
- Người dùng chỉ nên bổ sung minh chứng hoặc thông tin theo yêu cầu.
- Admin chờ kết quả xác minh để đưa ra quyết định.

---

### VERIFIED — Đã xác minh

Yêu cầu đã được xác minh là hợp lệ.

Điều này có nghĩa:

- Thông tin yêu cầu đủ tin cậy.
- Nhu cầu hỗ trợ có thật.
- Admin có thể chuyển yêu cầu thành chiến dịch nếu cần kêu gọi cộng đồng.
- Yêu cầu có thể được dùng làm cơ sở để điều phối hỗ trợ.

Bước tiếp theo có thể là:

- Tạo chiến dịch cứu trợ.
- Gán tình nguyện viên hỗ trợ.
- Kết nối với điểm tập kết hoặc nguồn lực sẵn có.
- Đóng yêu cầu nếu đã được xử lý bằng nguồn lực nội bộ.

---

### REJECTED — Bị từ chối

Yêu cầu bị từ chối khi không đủ điều kiện xử lý.

Một số lý do thường gặp:

- Thông tin không chính xác.
- Không liên hệ được người gửi.
- Không có minh chứng cần thiết.
- Yêu cầu bị trùng với yêu cầu khác.
- Nội dung không thuộc phạm vi cứu trợ của hệ thống.
- Có dấu hiệu spam hoặc lợi dụng.

Người dùng nên làm gì:

- Đọc lý do từ chối nếu admin có ghi chú.
- Tạo yêu cầu mới nếu có thông tin chính xác hơn.
- Liên hệ admin nếu cho rằng yêu cầu bị từ chối nhầm.

---

### CONVERTED_TO_CAMPAIGN — Đã chuyển thành chiến dịch

Yêu cầu đã được chuyển thành một chiến dịch cứu trợ.

Điều này có nghĩa:

- Yêu cầu đã được xác minh.
- Admin quyết định cần kêu gọi nguồn lực cộng đồng.
- Chiến dịch có thể có mục tiêu gây quỹ, danh sách nhu cầu, điểm tập kết và thời gian hoạt động.

Người dùng có thể:

- Theo dõi chiến dịch liên quan.
- Chia sẻ chiến dịch để kêu gọi hỗ trợ.
- Xem tiến độ đóng góp nếu chiến dịch công khai.

---

### CLOSED — Đã đóng

Yêu cầu đã kết thúc xử lý.

Yêu cầu có thể được đóng khi:

- Đã chuyển thành chiến dịch.
- Đã được hỗ trợ xong.
- Không còn nhu cầu cứu trợ.
- Bị trùng và đã được gộp vào yêu cầu khác.
- Admin quyết định kết thúc xử lý.

## Người dùng có thể sửa yêu cầu khi nào?

Người dùng thường có thể sửa yêu cầu khi:

- Yêu cầu mới gửi.
- Yêu cầu đang chờ xử lý.
- Admin yêu cầu bổ sung thông tin.

Người dùng thường không thể sửa toàn bộ yêu cầu khi:

- Yêu cầu đang xác minh hiện trường.
- Yêu cầu đã được xác minh.
- Yêu cầu đã chuyển thành chiến dịch.
- Yêu cầu đã bị từ chối hoặc đóng.

## Câu hỏi thường gặp

### Vì sao yêu cầu của tôi vẫn đang chờ xử lý?

Có thể do admin đang phân loại yêu cầu, cần thêm thông tin hoặc đang chờ tình nguyện viên xác minh.

### Vì sao yêu cầu cần xác minh hiện trường?

Vì hệ thống cần bảo đảm thông tin chính xác trước khi kêu gọi cộng đồng đóng góp.

### Yêu cầu đã xác minh có chắc chắn được tạo chiến dịch không?

Không chắc chắn. Admin sẽ xem xét mức độ cần thiết, nguồn lực hiện có và phạm vi hỗ trợ trước khi tạo chiến dịch.

### Tôi có thể tạo lại yêu cầu bị từ chối không?

Có, nếu bạn có thông tin chính xác hơn hoặc bổ sung được minh chứng cần thiết.
