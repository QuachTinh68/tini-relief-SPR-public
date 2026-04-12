package com.example.cuutro_backend.dtos.chiendich;

public record CampaignMapSummaryResponse(
        long total,
        long active,
        long targetReached,
        long closed
) {
}
