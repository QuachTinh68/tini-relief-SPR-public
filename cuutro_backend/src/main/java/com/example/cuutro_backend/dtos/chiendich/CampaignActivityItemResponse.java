package com.example.cuutro_backend.dtos.chiendich;

import java.util.UUID;

public record CampaignActivityItemResponse(
        UUID id,
        String title,
        String meta
) {
}
