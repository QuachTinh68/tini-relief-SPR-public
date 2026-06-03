---
title: "Trợ lý AI: phạm vi và cách dùng"
source_type: "FAQ"
module: "AI_ASSISTANT"
role_scope: "PUBLIC"
version: 1
tags: ["ai", "rag", "chatbox", "pham-vi"]
---
# Trợ lý AI — phạm vi và cách dùng

## Trợ lý AI là gì?
Trợ lý AI trả lời câu hỏi về cách sử dụng hệ thống TiNi Relief, dựa trên tài liệu đã nạp (RAG). **Không tự bịa** quy trình hay số liệu.

## Cách hỏi
- Mở biểu tượng chat góc màn hình (mọi trang).
- Hoặc gọi API: `POST /api/ai/chat`, body: `{ "question": "...", "topK": 5 }`.
- Gửi kèm JWT nếu đã đăng nhập để xem thêm tài liệu theo vai trò.

## Phạm vi theo vai trò
| Trạng thái | Tài liệu truy cập |
|------------|-------------------|
| Chưa đăng nhập | PUBLIC |
| USER | PUBLIC + USER |
| VOLUNTEER | PUBLIC + USER + VOLUNTEER |
| ADMIN | PUBLIC + USER + VOLUNTEER + ADMIN |

## Khi không có câu trả lời
Hệ thống trả lời: *"Em chưa tìm thấy thông tin này trong dữ liệu hệ thống."*
- Có thể câu hỏi thuộc tài liệu cần **đăng nhập** (vd. thao tác admin, xác minh TNV).
- Hoặc nội dung chưa được admin nạp (ingest) vào cơ sở dữ liệu.

## Admin cập nhật tài liệu
1. Thêm/sửa file `.md` trong `doc/faq/public`, `user`, `volunteer`, `admin`.
2. Gọi `POST /api/admin/ai/ingest/default` (cần tài khoản ADMIN).

## Trợ lý AI có thể làm gì?

Trợ lý AI có thể:

- Giải thích cách sử dụng hệ thống.
- Hướng dẫn tạo yêu cầu cứu trợ.
- Hướng dẫn đóng góp chiến dịch.
- Giải thích trạng thái yêu cầu, chiến dịch, đóng góp.
- Hướng dẫn xử lý lỗi thường gặp.
- Trả lời dựa trên tài liệu đã được admin nạp vào hệ thống.

## Trợ lý AI không tự làm gì?

Trợ lý AI không tự động:

- Tạo yêu cầu cứu trợ thật.
- Duyệt hoặc từ chối yêu cầu.
- Xác nhận giao dịch tiền.
- Thay đổi trạng thái chiến dịch.
- Công khai báo cáo.
- Truy cập tài liệu vượt quyền người dùng.

Các thao tác quan trọng phải do người dùng hoặc admin xác nhận trên giao diện hệ thống.
