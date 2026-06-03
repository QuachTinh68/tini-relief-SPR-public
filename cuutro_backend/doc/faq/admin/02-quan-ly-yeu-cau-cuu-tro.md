---
title: "Quản lý yêu cầu cứu trợ (tổng quan)"
source_type: "ADMIN_GUIDE"
module: "RELIEF_REQUEST"
role_scope: "ADMIN"
version: 1
tags: ["admin", "yeu-cau-cuu-tro", "requests"]
---
# Quản lý yêu cầu cứu trợ (ADMIN)

## Danh sách yêu cầu
- `/admin/requests` — lọc theo trạng thái, mức độ khẩn cấp, thời gian.
- Tạo yêu cầu thủ công: `/admin/requests/create` (kênh MANUAL).

## Chi tiết và xử lý
- `/admin/requests/{requestId}` — xem đầy đủ evidence, GPS, nhu cầu.
- Sửa: `/admin/requests/{requestId}/edit`.
- Chuyển trạng thái: chờ xác minh → đang xác minh hiện trường → chấp nhận / từ chối.
- Gán TNV xác minh hiện trường.

## Chuyển thành chiến dịch
- Yêu cầu hợp lệ: tạo chiến dịch gây quỹ từ yêu cầu (CONVERTED_TO_CAMPAIGN).
- Thiết lập mục tiêu quỹ, thời gian, ảnh bìa, nhu cầu hiện vật.

## Phát hiện trùng lặp
- Hệ thống cảnh báo yêu cầu trùng địa chỉ — admin hợp nhất hoặc từ chối bản sao.

## Audit
- Thao tác admin lưu audit log (chỉnh sửa sau khi gửi, lý do sửa…).
