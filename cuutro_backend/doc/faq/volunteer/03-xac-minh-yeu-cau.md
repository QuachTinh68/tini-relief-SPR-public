---
title: "Xác minh yêu cầu cứu trợ hiện trường"
source_type: "VOLUNTEER_GUIDE"
module: "RELIEF_REQUEST"
role_scope: "VOLUNTEER"
version: 1
tags: ["volunteer", "xac-minh", "field-verify"]
---
# Xác minh yêu cầu cứu trợ hiện trường (VOLUNTEER)

## Luồng tổng quan
1. Nhận nhiệm vụ xác minh yêu cầu đã gửi từ USER.
2. Đến hiện trường, đối chiếu thông tin (địa điểm, mức độ thiệt hại, nhu cầu).
3. Cập nhật kết quả xác minh trên hệ thống.
4. Admin dùng kết quả để duyệt hoặc mở chiến dịch.

## Đường dẫn thao tác
- Chi tiết yêu cầu xác minh: `/volunteer/verification/{requestId}`.
- Chi tiết từng nhu cầu: `/volunteer/verification/{requestId}/needs/{needId}`.
- Chỉnh sửa thông tin (khi được phép): `/volunteer/verification/{requestId}/edit`.

## Việc cần làm khi xác minh
- Xác nhận GPS/địa chỉ có khớp mô tả không.
- Chụp ảnh hiện trường bổ sung nếu cần.
- Ghi chú mức độ khẩn cấp, số hộ ảnh hưởng, nhóm dễ tổn thương.
- Cập nhật trạng thái nhu cầu (đủ / thiếu / không phù hợp).

## Sau xác minh
- Yêu cầu chuyển trạng thái theo quy trình admin (vd. FIELD_VERIFYING → tiếp theo).
- USER theo dõi qua `/relief-request/history/{requestId}`.

## Lưu ý đạo đức nghề nghiệp
- Bảo mật thông tin người được hỗ trợ.
- Báo cáo trung thực; không xác minh sai địa điểm hoặc nhu cầu.
