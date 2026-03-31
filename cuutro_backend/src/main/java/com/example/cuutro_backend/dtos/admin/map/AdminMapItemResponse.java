package com.example.cuutro_backend.dtos.admin.map;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

public record AdminMapItemResponse(
        UUID id,
        String type,
        String title,
        String workflowStatus,
        String supportStatus,
        String severity,
        String addressText,
        Double lat,
        Double lng,
        Integer affectedPeople,
        List<String> categoryCodes,
        OffsetDateTime updatedAt
) {
}

