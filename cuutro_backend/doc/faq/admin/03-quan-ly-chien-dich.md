---
title: "Quản lý chiến dịch (tổng quan)"
source_type: "ADMIN_GUIDE"
module: "CAMPAIGN"
role_scope: "ADMIN"
version: 1
tags: ["admin", "chien-dich", "campaigns"]
---
# Quản lý chiến dịch và gim nổi bật (ADMIN)

## Danh sách chiến dịch
- `/admin/campaigns` — tạo mới, tìm kiếm, lọc trạng thái.

## Chi tiết chiến dịch
- `/admin/campaigns/{campaignId}` — sửa thông tin, mục tiêu quỹ, ảnh, nhu cầu.
- Mở/đóng gây quỹ: trạng thái `FUNDRAISING_OPEN` để nhận đóng góp công khai.
- Gửi email mở chiến dịch: `/admin/campaigns/{campaignId}/open-mail` (nếu dùng).

## Gim chiến dịch (pin) trang chủ
- Bật/tắt **is_pinned** trong quản lý chiến dịch.
- Chiến dịch gim hiển thị khu **Chiến dịch nổi bật** trên landing.
- API tham khảo: `PATCH /api/admin/campaigns/{id}/pin`.

## API công khai liên quan
- `GET /api/campaigns/featured` — danh sách gim.
- `GET /api/campaigns/top-open` — top 3 chiến dịch mở theo lượt ủng hộ.

## Kết thúc chiến dịch
- Đóng gây quỹ, tổng kết, công bố báo cáo minh bạch.
