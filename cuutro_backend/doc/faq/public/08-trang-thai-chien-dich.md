---
title: "Trạng thái chiến dịch"
source_type: "FAQ"
module: "CAMPAIGN"
role_scope: "PUBLIC"
version: 1
tags: ["chien-dich", "trang-thai", "fundraising"]
---

# Trạng thái chiến dịch

## Các trạng thái chính (hệ thống)

### DRAFT
Chiến dịch đang soạn, chưa công khai.

### READY
Đủ thông tin nhưng chưa mở gây quỹ.

### FUNDRAISING_OPEN
**Đang mở gây quỹ** — nhận đóng góp tiền/hiện vật mới. Hiển thị trên `/campaigns` và trang chủ.

### FUNDRAISING_CLOSED / CLOSED
Đã đóng nhận đóng góp mới (tùy cấu hình hiển thị).

### OPERATING
Đang triển khai cứu trợ (mua hàng, vận chuyển, phân phối).

## Người dùng cần biết
- Chỉ đóng góp khi trạng thái **FUNDRAISING_OPEN**.
- Theo dõi tiến độ % trên trang chi tiết chiến dịch.
- Xem báo cáo công khai tại `/campaigns/{id}/reports` nếu đã publish.

## Câu hỏi thường gặp

### Chiến dịch đã đóng có đóng góp được không?
Không — không tạo đóng góp mới.

### Làm sao biết chiến dịch còn mở?
Trên trang chi tiết hiển thị trạng thái và nút ủng hộ còn hoạt động.
