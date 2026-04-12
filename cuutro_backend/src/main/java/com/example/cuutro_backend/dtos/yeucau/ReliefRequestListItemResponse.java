package com.example.cuutro_backend.dtos.yeucau;

import java.time.OffsetDateTime;
import java.util.UUID;

public record ReliefRequestListItemResponse(
        UUID id,
        String code,
        String status,
        String title,
        String severity,
        String addressText,
        OffsetDateTime createdAt,
        OffsetDateTime updatedAt
) {
}

