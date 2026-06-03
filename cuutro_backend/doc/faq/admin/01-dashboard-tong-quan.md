---
title: "Dashboard quản trị tổng quan"
source_type: "ADMIN_GUIDE"
module: "DASHBOARD"
role_scope: "ADMIN"
version: 1
tags: ["admin", "dashboard", "kpi"]
---
# Dashboard quản trị (ADMIN)

## Truy cập
- Đăng nhập tài khoản **ADMIN**.
- Khu vực quản trị: `/admin` (dashboard mặc định tại `/admin`).

## Tổng quan KPI
- Số yêu cầu cứu trợ chờ xử lý.
- Chiến dịch đang mở / sắp kết thúc.
- Đóng góp mới, báo cáo chờ duyệt.
- Liên kết nhanh tới từng module.

## Menu chính
| Module | Đường dẫn | Chức năng |
|--------|-----------|-----------|
| Yêu cầu cứu trợ | `/admin/requests` | Duyệt, sửa, chuyển chiến dịch |
| Đóng góp | `/admin/donations` | Đối soát, xác nhận CK |
| Chiến dịch | `/admin/campaigns` | Tạo, sửa, gim, đóng/mở quỹ |
| Điểm tập kết | `/admin/staging-points` | Quản lý kho tiếp nhận |
| Người dùng | `/admin/users` | USER, TNV, phân quyền |
| Báo cáo chiến dịch | `/admin/campaign-reports` | Duyệt, công khai |

## Trợ lý AI cho ADMIN
- Khi chat có JWT ADMIN, trợ lý đọc thêm tài liệu **ADMIN** (quy trình duyệt, gim chiến dịch, ingest FAQ…).
