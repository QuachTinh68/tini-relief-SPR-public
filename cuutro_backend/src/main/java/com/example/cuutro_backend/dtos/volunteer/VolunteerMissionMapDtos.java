package com.example.cuutro_backend.dtos.volunteer;

import java.util.List;
import java.util.UUID;

public final class VolunteerMissionMapDtos {
    private VolunteerMissionMapDtos() {
    }

    public record MissionMapResponse(List<CampaignPin> campaigns, List<RequestPin> requests) {
    }

    public record CampaignPin(
            UUID campaignId,
            String title,
            String status,
            double lat,
            double lng,
            String location,
            String code,
            String imageUrl
    ) {
    }

    public record RequestPin(
            UUID requestId,
            String code,
            String title,
            String status,
            String volunteerReportSubmittedAt,
            String severity,
            double lat,
            double lng,
            String addressText,
            String imageUrl
    ) {
    }
}
