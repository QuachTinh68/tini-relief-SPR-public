---
title: "Admin dashboard và thống kê chi tiết"
source_type: "ADMIN_GUIDE"
module: "DASHBOARD"
role_scope: "ADMIN"
version: 1
tags: ["admin", "dashboard", "kpi", "thong-ke", "canh-bao"]
---

# Admin dashboard và thống kê chi tiết

## Mục đích

Dashboard tại `/admin` giúp admin nắm nhanh tình hình vận hành.

## Chỉ số yêu cầu cứu trợ

- Yêu cầu mới, chờ phân loại, cần bổ sung thông tin.
- Đang xác minh hiện trường, đã xác minh, đã chuyển chiến dịch.

## Chỉ số chiến dịch

- Chiến dịch đang mở gây quỹ, sắp kết thúc, đã đóng.
- Tiến độ quỹ và nhu cầu hiện vật còn thiếu.

## Chỉ số đóng góp

- Tiền chờ đối soát, giao dịch chưa khớp.
- Hiện vật chờ tiếp nhận hoặc chờ xác nhận.

## Ưu tiên xử lý

1. Yêu cầu `CRITICAL` hoặc `HIGH`.
2. Giao dịch tiền có biên lai nhưng chưa khớp.
3. Báo cáo chờ công khai.
4. Hồ sơ volunteer chờ duyệt.
