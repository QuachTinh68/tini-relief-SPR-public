---
title: "Quản lý đóng góp (tổng quan)"
source_type: "ADMIN_GUIDE"
module: "DONATION"
role_scope: "ADMIN"
version: 1
tags: ["admin", "dong-gop", "donations"]
---
# Quản lý đóng góp (ADMIN)

## Danh sách đóng góp
- `/admin/donations` — tất cả khoản tiền mặt và đăng ký hiện vật.
- Lọc theo chiến dịch, trạng thái thanh toán, thời gian.

## Chi tiết đóng góp
- `/admin/donations/{donationId}`.
- Xác nhận thủ công nếu sao kê chưa khớp tự động.
- Xử lý chuyển khoản sai nội dung (tra cứu mã tham chiếu).

## Đối soát ngân hàng
- Hệ thống lấy sao kê qua Google Apps Script (`app.bank-ledger` trong cấu hình).
- Khớp nội dung CK với mã đóng góp → cập nhật trạng thái **thành công**.

## Hiện vật
- Theo dõi đăng ký từ USER và xác nhận tiếp nhận từ TNV.
- Hủy / điều chỉnh đăng ký khi cần (theo quyền admin).

## Minh bạch
- Mọi khoản gắn `chien_dich_id` — phục vụ báo cáo và dashboard KPI.
