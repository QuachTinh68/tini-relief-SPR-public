package com.example.cuutro_backend.dtos.chiendich;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

public record CampaignDonorLedgerRowResponse(
        UUID donationId,
        String donorName,
        BigDecimal displayCash,
        String cashPaymentStatus,
        Instant cashPaidAt,
        String kind,
        UUID needId,
        String needLabel,
        BigDecimal pledgedQty,
        String pledgedUnit,
        BigDecimal pledgedAmount,
        String donationStatus,
        Instant createdAt
) {
}

