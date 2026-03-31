package com.example.cuutro_backend.dtos.donggop;

import java.time.OffsetDateTime;
import java.util.UUID;

/**
 * @param paidAt Thời điểm ghi có trên sao kê (chỉ có khi khớp {@code lich_su_bien_dong_tk}), không phải lúc tạo QR.
 */
public record CashPaymentStatusResponse(
        UUID donationId,
        String paymentStatus,
        String counterpartyName,
        OffsetDateTime paidAt
) {
}
