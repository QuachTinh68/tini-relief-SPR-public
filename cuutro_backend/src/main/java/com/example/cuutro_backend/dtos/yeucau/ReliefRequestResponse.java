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
        String contactName,
        String contactPhone,
        String contactEmail,
        String contactAddress,
        String contactRole,
        String contactNote,
        String addressText,
        String lat,
        String lng,
        Integer affectedPeople,
        Boolean otpVerified,
        String incidentType,
        String locationNote,
        Boolean urgent,
        List<String> vulnerableGroups,
        OffsetDateTime createdAt,
        OffsetDateTime updatedAt,
        UUID campaignId,
        EditPermission editPermission,
        List<BeneficiarySummary> beneficiaries,
        List<NeedSummary> needs,
        EvidenceSummary evidence
) {
    public record EditPermission(
            boolean canFullEdit,
            boolean canSupplementOnly,
            String message
    ) {
    }

    public record NeedSummary(
            UUID id,
            String kind,
            String name,
            UUID vatPhamId,
            String unit,
            String qty,
            String amount,
            String note
    ) {
    }

    public record BeneficiarySummary(
            UUID id,
            String kind,
            String name,
            String phone,
            String addressText,
            Integer affectedPeople,
            String relation,
            String note,
            Boolean isPrimary
    ) {
    }

    public record EvidenceSummary(
            List<String> imageNames,
            List<String> docNames,
            String note
    ) {
    }
}

