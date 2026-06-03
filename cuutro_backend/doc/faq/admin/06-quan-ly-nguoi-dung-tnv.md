---
title: "Quản lý người dùng và tình nguyện viên"
source_type: "ADMIN_GUIDE"
module: "USER_MANAGEMENT"
role_scope: "ADMIN"
version: 1
tags: ["admin", "users", "volunteer", "role"]
---
# Quản lý người dùng và tình nguyện viên (ADMIN)

## Danh sách người dùng
- `/admin/users` — tất cả tài khoản USER, VOLUNTEER, ADMIN.

## Thao tác thường dùng
- Xác minh hồ sơ TNV: duyệt / từ chối / yêu cầu bổ sung giấy tờ.
- Khóa hoặc tạm ngưng tài khoản vi phạm (`SUSPENDED`).
- Phân quyền: gán role VOLUNTEER hoặc ADMIN (theo chính sách tổ chức).

## TNV chưa xác minh
- Không truy cập `/volunteer/dashboard` (requireVerified).
- Admin xem hồ sơ đăng ký tại `/volunteer/register` hoặc module users.

## Bảo mật
- Không chia sẻ mật khẩu người dùng.
- Thao tác nhạy cảm nên có audit log.
