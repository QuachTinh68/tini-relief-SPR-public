---
title: "Tài khoản và đăng nhập người dùng"
source_type: "USER_GUIDE"
module: "AUTH"
role_scope: "USER"
version: 1
tags: ["tai-khoan", "dang-nhap", "user", "bao-mat"]
---
# Tài khoản người dùng (USER)

## Đăng ký
1. Vào `/register`.
2. Nhập họ tên, email, mật khẩu, số điện thoại (theo form).
3. Xác nhận điều khoản và gửi đăng ký.
4. Đăng nhập tại `/login` sau khi tài khoản sẵn sàng.

## Đăng nhập / quên mật khẩu
- **Đăng nhập:** `/login` — dùng **email** và mật khẩu (không phải username).
- **Quên mật khẩu:** `/forgot-password` — nhận hướng dẫn đặt lại qua email.

## Hồ sơ cá nhân
- Đường dẫn: `/profile`.
- Cập nhật họ tên, số điện thoại, địa chỉ, ngày sinh.
- Đổi mật khẩu trong phần bảo mật (nếu có trên giao diện).

## Phiên đăng nhập
- Hệ thống dùng JWT (access token + refresh token).
- Hết phiên: đăng nhập lại; chatbox và API có thể báo lỗi 401.

## Phân quyền USER
USER **không** truy cập `/admin` hay `/volunteer/dashboard` (trừ khi tài khoản được gán thêm vai trò VOLUNTEER/ADMIN).
