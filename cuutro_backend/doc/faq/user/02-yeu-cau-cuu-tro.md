---
title: "Tạo và theo dõi yêu cầu cứu trợ"
source_type: "USER_GUIDE"
module: "RELIEF_REQUEST"
role_scope: "USER"
version: 1
tags: ["yeu-cau-cuu-tro", "relief-request", "workflow"]
---
# Tạo và theo dõi yêu cầu cứu trợ (USER)

## Tạo yêu cầu mới
1. Đăng nhập USER.
2. Vào **Tạo yêu cầu cứu trợ** (`/relief-request/create`).
3. Điền các bước: thông tin người gửi, tình huống, nhu cầu, địa điểm, minh chứng, xem lại và gửi.
4. Chọn vị trí bằng GPS hoặc tìm địa chỉ trên bản đồ (Geoapify nếu đã cấu hình).
5. Đính kèm ảnh/tài liệu minh chứng khi cần.
6. Hoàn tất OTP nếu hệ thống yêu cầu.

## Tạo yêu cầu đại diện (người khác)
- Chọn loại người gửi: **Đại diện**.
- Nhập thông tin liên hệ người được hỗ trợ.
- Mô tả rõ địa điểm và mức độ khẩn cấp.

## Theo dõi sau khi gửi
- **Lịch sử yêu cầu:** `/relief-request/history`.
- **Chi tiết từng yêu cầu:** `/relief-request/history/{requestId}`.
- Trạng thái thường gặp: chờ xử lý, đang xác minh, đã chuyển thành chiến dịch, từ chối, v.v. (do admin điều phối).

## Sau khi admin duyệt
- Yêu cầu hợp lệ có thể được chuyển thành **chiến dịch gây quỹ**.
- USER theo dõi tiến độ qua chi tiết yêu cầu hoặc trang chiến dịch liên quan.

## Lưu ý
- Mô tả địa điểm rõ ràng giúp điều phối nhanh.
- Không gửi thông tin nhạy cảm không cần thiết.
- Hệ thống có cơ chế phát hiện yêu cầu trùng địa chỉ (duplicate).
