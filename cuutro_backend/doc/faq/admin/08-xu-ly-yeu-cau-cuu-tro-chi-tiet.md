---
title: "Admin xử lý yêu cầu cứu trợ"
source_type: "ADMIN_GUIDE"
module: "ADMIN_RELIEF_REQUEST"
role_scope: "ADMIN"
version: 1
tags: ["admin", "yeu-cau-cuu-tro", "duyet-yeu-cau", "xac-minh"]
---

# Admin xử lý yêu cầu cứu trợ

## Mục đích

Tài liệu này hướng dẫn quản trị viên xử lý yêu cầu cứu trợ từ lúc người dùng gửi lên hệ thống cho đến khi yêu cầu được xác minh, từ chối hoặc chuyển thành chiến dịch cứu trợ.

## Luồng xử lý tổng quát

1. Admin xem danh sách yêu cầu mới.
2. Kiểm tra thông tin cơ bản.
3. Phân loại mức độ ưu tiên.
4. Kiểm tra trùng lặp theo địa điểm hoặc nội dung.
5. Yêu cầu bổ sung thông tin nếu cần.
6. Phân công tình nguyện viên xác minh hiện trường.
7. Ghi nhận kết quả xác minh.
8. Ra quyết định:
   - Duyệt yêu cầu.
   - Từ chối yêu cầu.
   - Chuyển yêu cầu thành chiến dịch.
   - Đóng yêu cầu.

## Bước 1: Xem danh sách yêu cầu

Admin vào trang quản lý yêu cầu cứu trợ để xem các yêu cầu mới.

Admin nên ưu tiên kiểm tra:

- Yêu cầu có trạng thái `SUBMITTED`.
- Yêu cầu có mức độ `HIGH` hoặc `CRITICAL`.
- Yêu cầu được đánh dấu SOS.
- Yêu cầu có nhiều người bị ảnh hưởng.
- Yêu cầu ở khu vực đang có thiên tai, bão lũ, cháy nổ hoặc sự cố khẩn cấp.

## Bước 2: Kiểm tra thông tin yêu cầu

Admin cần kiểm tra các nhóm thông tin sau:

### Thông tin người gửi

- Tên người liên hệ.
- Số điện thoại.
- Tài khoản tạo yêu cầu.
- Loại người gửi: tự gửi, đại diện, tình nguyện viên, chính quyền hoặc tổ chức.

### Thông tin người được hỗ trợ

- Người được hỗ trợ là cá nhân, hộ gia đình, nhóm người hay tổ chức.
- Tên người/hộ/nhóm được hỗ trợ.
- Số người bị ảnh hưởng.
- Quan hệ giữa người gửi và người được hỗ trợ.

### Thông tin sự cố

- Tiêu đề.
- Mô tả tình huống.
- Địa chỉ.
- Tọa độ GPS nếu có.
- Mức độ nghiêm trọng.
- Nhóm dễ tổn thương: trẻ em, người già, người khuyết tật, phụ nữ mang thai, hộ nghèo.

### Minh chứng

- Ảnh hiện trường.
- Tài liệu đính kèm.
- Ghi chú bổ sung.
- Thông tin từ tình nguyện viên hoặc chính quyền địa phương nếu có.

## Bước 3: Kiểm tra yêu cầu trùng lặp

Admin cần kiểm tra xem yêu cầu có trùng với yêu cầu khác không.

Dấu hiệu trùng lặp:

- Cùng địa chỉ.
- Cùng tọa độ gần nhau.
- Cùng người liên hệ.
- Cùng mô tả sự cố.
- Cùng nhóm người được hỗ trợ.

Nếu trùng lặp:

- Không nên tạo nhiều chiến dịch cho cùng một sự cố.
- Có thể đánh dấu yêu cầu là trùng.
- Có thể gộp thông tin vào yêu cầu chính.
- Ghi chú rõ lý do xử lý trùng.

## Bước 4: Yêu cầu bổ sung thông tin

Nếu thông tin chưa đủ, admin chuyển yêu cầu sang trạng thái `NEED_MORE_INFO`.

Các trường hợp cần bổ sung:

- Thiếu địa chỉ cụ thể.
- Thiếu số điện thoại liên hệ.
- Mô tả quá ngắn hoặc không rõ.
- Không có ảnh minh chứng.
- Số người bị ảnh hưởng chưa rõ.
- Không rõ người gửi có phải đại diện hợp lệ không.

Ghi chú cho người dùng nên rõ ràng, ví dụ:

- “Vui lòng bổ sung ảnh hiện trường.”
- “Vui lòng nhập số người bị ảnh hưởng.”
- “Vui lòng ghi rõ quan hệ với người được hỗ trợ.”
- “Vui lòng cung cấp địa chỉ chi tiết hơn để tình nguyện viên xác minh.”

## Bước 5: Phân công xác minh hiện trường

Khi yêu cầu cần kiểm chứng thực tế, admin phân công tình nguyện viên.

Admin nên chọn tình nguyện viên dựa trên:

- Khu vực hoạt động.
- Kỹ năng phù hợp.
- Trạng thái sẵn sàng.
- Kinh nghiệm xác minh.
- Khoảng cách đến địa điểm sự cố.

Sau khi phân công, yêu cầu chuyển sang trạng thái `FIELD_VERIFYING`.

## Bước 6: Ghi nhận kết quả xác minh

Sau khi tình nguyện viên báo cáo, admin xem kết quả xác minh.

Kết quả có thể bao gồm:

- Ghi chú hiện trường.
- Ảnh minh chứng.
- Mức độ ảnh hưởng thực tế.
- Số người cần hỗ trợ.
- Đề xuất nhu cầu hỗ trợ.
- Đề xuất có nên mở chiến dịch hay không.

Admin cần đối chiếu báo cáo với nội dung yêu cầu ban đầu.

## Bước 7: Duyệt hoặc từ chối yêu cầu

### Duyệt yêu cầu

Admin duyệt khi:

- Thông tin đáng tin cậy.
- Nhu cầu hỗ trợ rõ ràng.
- Địa điểm xác định được.
- Không phải yêu cầu trùng hoặc spam.
- Có căn cứ để điều phối hỗ trợ.

Khi duyệt, yêu cầu chuyển sang trạng thái `VERIFIED`.

### Từ chối yêu cầu

Admin từ chối khi:

- Không đủ căn cứ.
- Không liên hệ được.
- Thông tin sai lệch.
- Không thuộc phạm vi hỗ trợ.
- Có dấu hiệu lợi dụng.
- Đã có yêu cầu khác xử lý cùng trường hợp.

Khi từ chối, admin nên ghi rõ lý do.

## Bước 8: Chuyển yêu cầu thành chiến dịch

Yêu cầu chỉ nên chuyển thành chiến dịch khi đã ở trạng thái `VERIFIED`.

Admin cần chuẩn bị:

- Tên chiến dịch.
- Mô tả chiến dịch.
- Mục tiêu gây quỹ.
- Danh sách nhu cầu.
- Thời gian gây quỹ.
- Điểm tập kết.
- Ảnh bìa hoặc minh chứng.
- Thông tin công khai phù hợp.

## Lưu ý bảo mật

Admin không nên công khai:

- CCCD.
- Số điện thoại đầy đủ nếu không cần.
- Địa chỉ quá chi tiết của người gặp nạn.
- Tài liệu riêng tư.
- Thông tin trẻ em hoặc người yếu thế nếu có rủi ro.

## Câu hỏi thường gặp

### Admin có thể tự tạo yêu cầu cứu trợ không?

Có. Admin có thể tạo yêu cầu từ thông tin nhận qua hotline, mạng xã hội, chính quyền hoặc tình nguyện viên.

### Có nên chuyển mọi yêu cầu đã xác minh thành chiến dịch không?

Không. Một số yêu cầu có thể được hỗ trợ bằng nguồn lực sẵn có mà không cần mở chiến dịch công khai.

### Khi nào nên ưu tiên xử lý yêu cầu?

Nên ưu tiên yêu cầu có mức độ khẩn cấp cao, nhiều người bị ảnh hưởng, có nhóm dễ tổn thương hoặc cần cứu trợ ngay.
