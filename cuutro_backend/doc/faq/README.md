# Kho tài liệu trợ lý AI (RAG)

Tài liệu được chia theo **phạm vi truy cập** (`role_scope`). Khi hỏi chat, hệ thống chỉ trả lời dựa trên tài liệu người dùng được phép xem.

## Cấu trúc thư mục

| Thư mục | `role_scope` | Ai được xem |
|---------|--------------|-------------|
| `public/` | PUBLIC | Khách chưa đăng nhập, mọi người |
| `user/` | USER | Tài khoản USER (và VOLUNTEER, ADMIN) |
| `volunteer/` | VOLUNTEER | Tình nguyện viên đã đăng nhập (và ADMIN) |
| `admin/` | ADMIN | Chỉ quản trị viên |

**Thứ bậc khi đăng nhập:** ADMIN → PUBLIC + USER + VOLUNTEER + ADMIN. VOLUNTEER → PUBLIC + USER + VOLUNTEER. USER → PUBLIC + USER.

## Nạp dữ liệu (ingest)

```http
POST /api/admin/ai/ingest/default
Authorization: Bearer <token ADMIN>
```

Nạp một thư mục riêng:

```http
POST /api/admin/ai/ingest/folder
Content-Type: application/json

{
  "relativePath": "doc/faq/user",
  "sourceType": "USER_GUIDE",
  "roleScope": "USER",
  "module": "GENERAL"
}
```

## Quy ước viết file

- Định dạng Markdown (`.md`), tiếng Việt.
- **Front matter YAML** ở đầu file (khuyến nghị bắt buộc):

```yaml
---
title: "Tên tài liệu"
source_type: "USER_GUIDE"
module: "RELIEF_REQUEST"
role_scope: "PUBLIC"
version: 1
tags: ["yeu-cau", "workflow"]
---
```

- Nếu không có front matter, ingest dùng `role_scope` của thư mục.
- Tiêu đề cấp 1 `#` = tên tài liệu; mục `##` để chia chunk.
- Dùng đúng tên menu/đường dẫn web (vd. `/relief-request/create`, `/admin/campaigns`).

### `source_type`

`FAQ`, `USER_GUIDE`, `ADMIN_GUIDE`, `VOLUNTEER_GUIDE`, `WORKFLOW`, `POLICY`, `ERROR_GUIDE`, `DATABASE_DOC`, `TECHNICAL_GUIDE`

### `module`

`AUTH`, `RELIEF_REQUEST`, `BENEFICIARY`, `CAMPAIGN`, `DONATION`, `BANK_LEDGER`, `VOLUNTEER`, `RECEIVING`, `REPORT`, `DASHBOARD`, `USER_MANAGEMENT`, `AI_ASSISTANT`, `GENERAL`, `STAGING_POINT`

## Quy ước không đưa vào tài liệu RAG

Không đưa vào file FAQ hướng dẫn người dùng:

- API key, mật khẩu, token.
- Dữ liệu cá nhân thật, số điện thoại thật.
- Thông tin nội bộ chưa được phép công khai.
- Ghi chú kỹ thuật ingest/test (chỉ để trong README hoặc `admin/07-bao-cao-va-ai-ingest.md`).

## Quy trình kiểm tra sau ingest

1. `GET /api/ai/health` — kiểm tra `activeDocuments`, `activeChunks`, `ready`.
2. Hỏi thử 5 câu PUBLIC / USER / VOLUNTEER / ADMIN (xem `doc/ai_v1.txt` mục test).
3. Khách không đăng nhập không được trả lời chi tiết nội dung ADMIN.

## Tính năng ingest

- **Idempotent:** file không đổi → `SKIPPED`.
- **Front matter:** metadata document từ YAML.
- **Hybrid search:** vector + keyword khi chat.

## Sau khi thêm/sửa file

```bash
node scripts/sync-faq-ai-v1.cjs   # tùy chọn — đồng bộ theo ai_v1
```

Luôn chạy lại `POST /api/admin/ai/ingest/default`.
