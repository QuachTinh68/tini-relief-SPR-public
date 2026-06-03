---
title: "Vai trò tổng quan trong hệ thống TiNi Relief"
source_type: "FAQ"
module: "AUTH"
role_scope: "PUBLIC"
version: 1
tags: ["vai-tro", "phan-quyen", "guest", "user", "volunteer", "admin"]
---
# Vai trò trong hệ thống TiNi Relief

Hệ thống quản lý chiến dịch cứu trợ và thiện nguyện. **Có bốn nhóm vai trò chính** (luôn liệt kê đủ khi hỏi về phân quyền):

| Vai trò | Ai là | Việc chính |
|---------|--------|------------|
| **Khách** | Chưa đăng nhập | Xem chiến dịch công khai, đóng góp một phần, chat AI tài liệu PUBLIC |
| **USER** | Người dùng đã đăng ký | Yêu cầu cứu trợ, theo dõi yêu cầu, đóng góp chiến dịch |
| **VOLUNTEER** | Tình nguyện viên (sau khi admin duyệt hồ sơ) | Xác minh hiện trường, tiếp nhận hiện vật, báo cáo chiến dịch |
| **ADMIN** | Quản trị viên | Duyệt yêu cầu, chiến dịch, người dùng/TNV, điểm tập kết, báo cáo |

Chi tiết từng vai trò:

## Khách (chưa đăng nhập)
- Xem trang chủ, danh sách chiến dịch công khai (`/campaigns`).
- Xem bản đồ chiến dịch (`/campaign-map`) nếu được bật.
- Đóng góp tiền mặt một số chiến dịch đang mở (chuyển khoản).
- Dùng trợ lý AI với tài liệu **PUBLIC** (hướng dẫn chung).

## Người dùng (USER)
- Đăng ký (`/register`), đăng nhập (`/login`).
- Tạo yêu cầu cứu trợ, theo dõi lịch sử yêu cầu.
- Đóng góp chiến dịch, xem **Đóng góp của tôi** (`/my-donations`).
- Quản lý hồ sơ (`/profile`).

## Tình nguyện viên (VOLUNTEER)
- Đăng ký hồ sơ TNV (`/volunteer/register`), chờ admin xác minh.
- Bảng điều khiển (`/volunteer/dashboard`), xác minh yêu cầu hiện trường.
- Tiếp nhận hiện vật tại điểm tập kết, gửi báo cáo chiến dịch.

## Quản trị viên (ADMIN)
- Khu vực `/admin`: yêu cầu cứu trợ, chiến dịch, đóng góp, điểm tập kết, người dùng, báo cáo.
- Duyệt yêu cầu, mở chiến dịch gây quỹ, gim chiến dịch nổi bật.

## Trợ lý AI và phạm vi tài liệu
- **Chưa đăng nhập:** chỉ câu trả lời từ tài liệu PUBLIC.
- **Đã đăng nhập USER:** thêm tài liệu USER (yêu cầu cứu trợ, đóng góp chi tiết…).
- **VOLUNTEER / ADMIN:** thêm tài liệu theo vai trò tương ứng.

## Trợ lý AI trả lời theo vai trò

Trợ lý AI sử dụng phạm vi tài liệu theo quyền truy cập:

- Khách chưa đăng nhập chỉ xem tài liệu `PUBLIC`.
- USER xem được tài liệu `PUBLIC` và `USER`.
- VOLUNTEER xem được tài liệu `PUBLIC`, `USER` và `VOLUNTEER`.
- ADMIN xem được toàn bộ tài liệu `PUBLIC`, `USER`, `VOLUNTEER`, `ADMIN`.

Nếu người dùng hỏi về chức năng vượt quyền, trợ lý AI chỉ giải thích ở mức tổng quan và không cung cấp hướng dẫn nội bộ chi tiết.
