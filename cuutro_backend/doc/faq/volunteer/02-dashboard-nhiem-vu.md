---
title: "Dashboard và nhiệm vụ tình nguyện viên"
source_type: "VOLUNTEER_GUIDE"
module: "VOLUNTEER"
role_scope: "VOLUNTEER"
version: 1
tags: ["volunteer", "dashboard", "nhiem-vu"]
---
# Bảng điều khiển tình nguyện viên

## Truy cập
- Đường dẫn: `/volunteer/dashboard`.
- Yêu cầu: đăng nhập vai trò **VOLUNTEER** (hoặc ADMIN), tài khoản TNV **đã được xác minh** (`requireVerified`).

## Nội dung thường có trên dashboard
- Tổng quan KPI: nhiệm vụ, xác minh, tiếp nhận.
- Danh sách nhiệm vụ hôm nay / sắp tới.
- Biểu đồ tiến độ, thông báo.
- Liên kết nhanh tới yêu cầu cần xác minh.

## Nhiệm vụ được gán
- Admin hoặc hệ thống điều phối gán TNV cho yêu cầu/chiến dịch.
- TNV mở chi tiết từ dashboard hoặc danh sách xác minh.

## Khi chưa xác minh
- Truy cập dashboard có thể bị chặn — hoàn tất hồ sơ tại `/volunteer/register` và chờ admin duyệt.

## Lịch và báo cáo
- Một số màn hình lịch trình / báo cáo nằm trong module volunteer-dashboard (tùy phiên bản triển khai frontend).
