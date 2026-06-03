---
title: "Lỗi thường gặp"
source_type: "FAQ"
module: "SUPPORT"
role_scope: "PUBLIC"
version: 1
tags: ["loi", "faq", "ho-tro"]
---

# Lỗi thường gặp

## Mục đích
Hướng dẫn xử lý các vấn đề phổ biến khi dùng TiNi Relief.

## Không đăng nhập được
- Kiểm tra **email** và mật khẩu (đăng nhập dùng email, không phải username).
- Dùng **Quên mật khẩu** tại `/forgot-password`.
- Xóa token cũ: đăng xuất, xóa cache trình duyệt, thử lại.

## Không gửi được yêu cầu cứu trợ
- Cần đăng nhập USER.
- Kiểm tra các bước bắt buộc: tiêu đề, mô tả, địa điểm, nhu cầu.
- File ảnh quá lớn có thể bị từ chối — giảm dung lượng.
- OTP chưa xác minh (nếu bật).

## Không upload được ảnh
- Định dạng hỗ trợ: JPG, PNG thông dụng.
- Dung lượng tối đa theo cấu hình server (thường vài MB).

## Không thấy chiến dịch
- Chỉ chiến dịch **FUNDRAISING_OPEN** hiển thị để ủng hộ mới.
- Chiến dịch nháp/chưa mở không hiện công khai.

## Đóng góp chưa được xác nhận
- Trạng thái `PAID_PENDING_CONFIRM`: đang chờ khớp sao kê.
- Kiểm tra **đúng nội dung chuyển khoản** (mã tham chiếu).
- Chờ đồng bộ sao kê hoặc liên hệ admin.

## Chuyển khoản sai nội dung
- Chụp biên lai, ghi rõ thời gian, số tiền, tên người chuyển.
- Liên hệ admin — không tạo nhiều khoản đóng góp trùng một giao dịch.

## Trợ lý AI không tìm thấy thông tin

Điều này xảy ra khi:

- Câu hỏi nằm ngoài phạm vi tài liệu đã nạp.
- Tài liệu liên quan chưa được cập nhật.
- Người dùng chưa đăng nhập nhưng hỏi về chức năng cần tài khoản USER/VOLUNTEER/ADMIN.
- Câu hỏi quá mơ hồ.

Cách xử lý:

1. Hỏi cụ thể hơn (tên trạng thái, đường dẫn trang).
2. Đăng nhập nếu câu hỏi liên quan tài khoản cá nhân.
3. Liên hệ admin nếu cần hỗ trợ thêm.

## Không có quyền truy cập (403)
- Route `/admin/**` cần ADMIN.
- `/volunteer/dashboard` cần VOLUNTEER đã xác minh.
- Đăng nhập đúng tài khoản vai trò.
