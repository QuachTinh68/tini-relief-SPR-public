package com.example.cuutro_backend.dtos.donggop;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

public record DonationResponse(
        UUID donationId,
        UUID campaignId,
        String campaignName,
        String campaignStatus,
        UUID userId,
        boolean anonymous,
        String status,
        String message,
        OffsetDateTime createdAt,
        BigDecimal cashAmount,
        String cashPaymentStatus,
        List<ItemLine> items
) {
    public record ItemLine(
            UUID donationItemId,
            UUID needId,
            String needKind,
            String needName,
            BigDecimal pledgedQty,
            String unit,
            BigDecimal estimatedUnitValue,
            BigDecimal estimatedValue,
            String note,
            String adminLineStatus,
            OffsetDateTime donorShipConfirmedAt
    ) {
    }
}

