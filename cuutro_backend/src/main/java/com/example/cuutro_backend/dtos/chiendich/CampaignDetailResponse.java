package com.example.cuutro_backend.dtos.chiendich;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record CampaignDetailResponse(
        UUID id,
        String title,
        String story,
        String imageUrl,
        String status,
        String publicSlug,
        String stagingPointName,
        String stagingVolunteerName,
        String stagingVolunteerPhone,
        BigDecimal requested,
        BigDecimal received,
        Long donors,
        Instant fundraisingEndAt,
        Instant createdAt,
        List<CampaignNeedResponse> needs,
        List<CampaignActivityItemResponse> updates,
        List<CampaignActivityItemResponse> recentDonors
) {
}
