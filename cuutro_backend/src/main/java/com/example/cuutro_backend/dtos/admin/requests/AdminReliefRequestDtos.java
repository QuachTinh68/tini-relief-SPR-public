package com.example.cuutro_backend.dtos.admin.requests;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

public class AdminReliefRequestDtos {

    /** Thống kê theo mock admin-request-manager: 5 ô (không dùng mock). */
    public record StatsResponse(
            long totalCount,
            long waitingCount,
            long needMoreCount,
            long verifyingCount,
            long verifiedCount
    ) {}

    public record ListItemResponse(
            UUID id,
            String code,
            String title,
            String requesterName,
            String contactPhone,
            String addressText,
            String severity,
            String status,
            OffsetDateTime createdAt
    ) {}

    public record ListResponse(
            StatsResponse stats,
            List<ListItemResponse> items,
            long total,
            int page,
            int size
    ) {}

    public record NeedItemResponse(
            UUID id,
            String kind,
            String name,
            String unit,
            BigDecimal qty,
            BigDecimal amount,
            String note
    ) {}

    public record EvidenceItemResponse(
            UUID id,
            String fileUrl,
            String mimeType,
            String fileName
    ) {}

    public record AuditLogItemResponse(
            OffsetDateTime atTime,
            String action,
            String title,
            String note
    ) {}

    public record VerificationSnapshotResponse(
            UUID tienTramId,
            UUID assignedUserId,
            String assignedUserDisplay,
            String authorityContact,
            String verifyStatus,
            String verifyNote
    ) {}

    public record LinkedCampaignResponse(
            UUID id,
            String name,
            String publicSlug
    ) {}

    public record DuplicateCandidateResponse(
            UUID id,
            String code,
            String title,
            String addressText,
            int similarityScore
    ) {}

    public record DetailResponse(
            UUID id,
            String code,
            String title,
            String description,
            String requesterName,
            String contactPhone,
            String contactEmail,
            String senderType,
            String addressText,
            Integer affectedPeople,
            Integer households,
            BigDecimal lat,
            BigDecimal lng,
            String severity,
            String status,
            String supportStatus,
            OffsetDateTime supportStatusUpdatedAt,
            boolean isSos,
            String normalizedAddress,
            String locationHash,
            String duplicateRisk,
            UUID duplicateOfId,
            String displayLevel,
            String incidentType,
            OffsetDateTime createdAt,
            OffsetDateTime updatedAt,
            List<NeedItemResponse> needs,
            List<EvidenceItemResponse> evidence,
            List<AuditLogItemResponse> auditLog,
            List<DuplicateCandidateResponse> duplicateCandidates,
            VerificationSnapshotResponse verification,
            LinkedCampaignResponse linkedCampaign
    ) {}

    public record UpdateStatusRequest(
            String statusCode,
            String reason
    ) {}

    public record UpdateVerificationRequest(
            String assignedUserId,
            String authorityContact,
            String verifyStatus,
            String verifyNote
    ) {}
}
