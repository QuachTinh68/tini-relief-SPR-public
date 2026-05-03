package com.example.cuutro_backend.dtos.volunteer;

import java.time.OffsetDateTime;
import java.util.UUID;

public class VolunteerAssignedCampaignDtos {
    public record CampaignOption(
            UUID campaignId,
            String code,
            String name,
            String point,
            OffsetDateTime fundraisingStartAt,
            OffsetDateTime fundraisingEndAt
    ) {}
}

