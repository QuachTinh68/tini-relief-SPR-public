package com.example.cuutro_backend.dtos.yeucau;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

public record ReliefRequestResponse(
        UUID id,
        String code,
        String status,
        String title,
        String description,
        String severity,
        String senderType,
        String displayLevel,
        String contactName,
        String contactPhone,
        String contactEmail,
        String addressText,
        String lat,
        String lng,
        Integer affectedPeople,
        Boolean otpVerified,
        String incidentType,
        OffsetDateTime createdAt,
        OffsetDateTime updatedAt,
        UUID campaignId,
        List<NeedSummary> needs,
        EvidenceSummary evidence
) {
    public record NeedSummary(
            UUID id,
            String kind,
            String name,
            String unit,
            String qty,
            String amount,
            String note
    ) {
    }

    public record EvidenceSummary(
            List<String> imageNames,
            List<String> docNames,
            String note
    ) {
    }
}

