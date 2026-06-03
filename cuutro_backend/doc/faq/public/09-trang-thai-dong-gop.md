---
title: "Trạng thái đóng góp"
source_type: "WORKFLOW"
module: "DONATION"
role_scope: "PUBLIC"
version: 1
tags: ["dong-gop", "trang-thai", "pledged", "confirmed"]
---

# Trạng thái đóng góp

## Mục đích

Tài liệu này giải thích các trạng thái của một khoản đóng góp tiền hoặc hiện vật trong hệ thống.

## Các trạng thái chính

### PLEDGED

Người dùng đã cam kết đóng góp nhưng hệ thống chưa xác nhận đã nhận tiền hoặc hiện vật.

### PAID_PENDING_CONFIRM

Người dùng đã chuyển khoản hoặc hệ thống đang chờ đối soát sao kê ngân hàng.

### RECEIVED_PENDING_CONFIRM

Hiện vật đã được tình nguyện viên tiếp nhận nhưng đang chờ admin xác nhận cuối cùng.

### CONFIRMED

Khoản đóng góp đã được xác nhận hợp lệ. Với tiền, số tiền được tính vào tiến độ chiến dịch. Với hiện vật, số lượng có thể được tính vào nhu cầu hoặc kho.

### NEED_MORE_INFO

Khoản đóng góp cần bổ sung thông tin, ví dụ thiếu mã chuyển khoản, sai số tiền, thiếu biên lai hoặc hiện vật giao không khớp.

### REJECTED

Khoản đóng góp bị từ chối do không đủ căn cứ xác nhận hoặc không phù hợp với chiến dịch.

### CANCELLED

Khoản đóng góp bị hủy bởi người dùng hoặc admin theo quy trình.

## Câu hỏi thường gặp

### Vì sao đóng góp của tôi chưa được xác nhận?

Có thể giao dịch chưa khớp sao kê, hiện vật chưa được tiếp nhận hoặc admin chưa xác nhận.

### Khi nào đóng góp được tính vào chiến dịch?

Khi trạng thái là `CONFIRMED`.

### Tôi chuyển khoản rồi nhưng vẫn là PLEDGED thì sao?

Bạn nên chờ hệ thống đồng bộ sao kê. Nếu lâu chưa cập nhật, hãy lưu biên lai và liên hệ admin.
