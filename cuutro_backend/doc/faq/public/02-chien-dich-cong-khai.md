---
title: "Xem chiến dịch công khai và ủng hộ"
source_type: "USER_GUIDE"
module: "CAMPAIGN"
role_scope: "PUBLIC"
version: 1
tags: ["chien-dich", "cong-khai", "ung-ho", "featured", "top-open"]
---
# Xem chiến dịch và ủng hộ (công khai)

## Xem danh sách chiến dịch
- Truy cập **Danh sách chiến dịch** (`/campaigns`) hoặc khu vực chiến dịch trên trang chủ.
- Chỉ chiến dịch **đang mở gây quỹ** (`FUNDRAISING_OPEN`) hiển thị để nhận ủng hộ mới.
- Mỗi thẻ chiến dịch: tên, mô tả ngắn, tiến độ % quỹ, ảnh bìa.

## Chiến dịch nổi bật trang chủ
- **Gim (pin):** admin chọn chiến dịch hiển thị ở mục nổi bật.
- **Top đang mở:** tối đa 3 chiến dịch mở có nhiều lượt ủng hộ nhất (dữ liệu thật từ hệ thống).

## Xem chi tiết chiến dịch
- Đường dẫn: `/campaigns/{campaignId}`.
- Xem mục tiêu quỹ, tiến độ, nhu cầu hiện vật (nếu có).
- Xem báo cáo công khai (nếu admin đã công bố): `/campaigns/{campaignId}/reports`.

## Ủng hộ tiền mặt (khách / user)
1. Vào trang chi tiết chiến dịch đang mở gây quỹ.
2. Chọn mức tiền hoặc nhập số tiền.
3. Chuyển khoản đúng **số tài khoản** và **nội dung chuyển khoản** (có mã tham chiếu).
4. Hệ thống đối soát sao kê ngân hàng và cập nhật trạng thái.

## Lưu ý
- Chiến dịch đã đóng hoặc chưa mở gây quỹ **không** nhận đóng góp mới.
- Để theo dõi đóng góp của bản thân sau khi đăng nhập, dùng **Đóng góp của tôi** (`/my-donations`).
