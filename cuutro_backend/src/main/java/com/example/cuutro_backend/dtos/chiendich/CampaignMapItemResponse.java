package com.example.cuutro_backend.dtos.chiendich;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record CampaignMapItemResponse(
        UUID id,
        String title,
        String status,
        String supportStatus,
        String location,
        String addressText,
        Double lat,
        Double lng,
        String categoryName,
        List<String> categoryCodes,
        String imageUrl,
        BigDecimal requested,
        BigDecimal received,
        Long donors,
        Instant fundraisingEndAt,
        Instant updatedAt
) {
}
