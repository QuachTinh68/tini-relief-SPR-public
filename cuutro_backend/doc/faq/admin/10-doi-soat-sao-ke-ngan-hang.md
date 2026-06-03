---
title: "Đối soát sao kê ngân hàng"
source_type: "ADMIN_GUIDE"
module: "BANK_LEDGER"
role_scope: "ADMIN"
version: 1
tags: ["admin", "sao-ke", "dong-gop", "chuyen-khoan"]
---

# Đối soát sao kê ngân hàng (ADMIN)

## Mục đích
Hướng dẫn admin xử lý đóng góp tiền mặt qua chuyển khoản và đồng bộ sao kê.

## Nguồn sao kê
- Hệ thống đồng bộ từ **Google Apps Script** (cấu hình `app.bank-ledger.apps-script-url`).
- Dữ liệu lưu trong `lich_su_bien_dong_tk`, `giao_dich_tien`.

## Luồng khớp tự động
1. USER tạo cam kết đóng góp → nhận **mã tham chiếu** trong nội dung CK.
2. Người chuyển khoản đúng số tiền và nội dung.
3. Sao kê đồng bộ về hệ thống.
4. Hệ thống khớp mã tham chiếu / số tiền / thời gian.
5. Trạng thái đóng góp → `CONFIRMED`.
6. Tiến độ quỹ chiến dịch cập nhật.

## Trạng thái cần admin xử lý
- `PLEDGED` — mới cam kết, chưa có tiền.
- `PAID_PENDING_CONFIRM` — chờ khớp sao kê.
- `NEED_MORE_INFO` — sai nội dung, sai số tiền, thiếu giao dịch.

## Xử lý thủ công
- Vào `/admin/donations` → chi tiết khoản đóng góp.
- Đối chiếu biên lai người ủng hộ gửi.
- Xác nhận `CONFIRMED` hoặc từ chối `REJECTED`.

## Chuyển khoản sai nội dung
- Tìm giao dịch trong sao kê theo số tiền, thời gian.
- Liên kết thủ công với `dong_gop` đúng.
- Ghi chú lý do trong audit.

## Lưu ý
- Không xác nhận trùng một giao dịch cho nhiều đóng góp.
- Minh bạch: mọi khoản gắn `chien_dich_id`.
