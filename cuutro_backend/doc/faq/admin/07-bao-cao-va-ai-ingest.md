---
title: "Báo cáo chiến dịch và nạp tài liệu AI"
source_type: "ADMIN_GUIDE"
module: "AI_ASSISTANT"
role_scope: "ADMIN"
version: 1
tags: ["admin", "bao-cao", "ai", "ingest", "rag"]
---
# Báo cáo chiến dịch và nạp tài liệu AI (ADMIN)

## Báo cáo chiến dịch
- `/admin/campaign-reports` — danh sách báo cáo TNV/admin gửi.
- `/admin/campaign-reports/{reportId}` — duyệt, từ chối, yêu cầu sửa.
- **Công khai:** người dân xem tại `/campaigns/{campaignId}/reports`.

## Quy trình duyệt báo cáo
1. TNV (hoặc admin) tạo báo cáo kèm ảnh, số liệu.
2. Admin kiểm tra tính xác thực.
3. Duyệt công khai hoặc trả về chỉnh sửa.

## Nạp tài liệu trợ lý AI (ingest)
Cập nhật FAQ sau khi sửa file trong `doc/faq/`:

```http
POST /api/admin/ai/ingest/default
Authorization: Bearer <accessToken ADMIN>
```

- Nạp đủ 4 thư mục: `public`, `user`, `volunteer`, `admin`.
- Mỗi thư mục gán đúng `role_scope`.
- Cần `GEMINI_API_KEY` hợp lệ.

## Kiểm tra sau ingest
```http
GET /api/ai/health
```
Xem `rag.activeChunks`, `rag.ready`, thống kê theo scope (nếu có).

## Nạp một thư mục riêng
```http
POST /api/admin/ai/ingest/folder
{
  "relativePath": "doc/faq/admin",
  "sourceType": "ADMIN_GUIDE",
  "roleScope": "ADMIN",
  "module": "GENERAL"
}
```
