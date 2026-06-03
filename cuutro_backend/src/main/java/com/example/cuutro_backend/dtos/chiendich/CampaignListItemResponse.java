package com.example.cuutro_backend.dtos.chiendich;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

public record CampaignListItemResponse(
        UUID id,
        String title,
        String story,
        String status,
        String supportStatus,
        boolean isSos,
        Instant verifiedAt,
        String location,
        String categoryName,
        String imageUrl,
        BigDecimal requested,
        BigDecimal received,
        Long donors,
        Instant fundraisingStartAt,
        Instant fundraisingEndAt,
        Instant createdAt,
        boolean cashOnly
) {
}
