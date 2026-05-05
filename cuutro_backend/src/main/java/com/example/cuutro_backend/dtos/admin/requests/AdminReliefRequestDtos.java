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
            String fileName,
            Long fileSize,
            String uploadedBy,
            OffsetDateTime uploadedAt
    ) {}

    public record AuditLogItemResponse(
            OffsetDateTime atTime,
            String action,
            String title,
            String note
    ) {}

    /** Đồng bộ checkbox checklist volunteer (nếu có trong result_json). */
    public record VolunteerChecklistItemSnapshot(String code, Boolean done) {}

    /**
     * Snapshot tiền trạm + các trường volunteer ghi vào {@code result_json}
     * (ghi chú, đề xuất, báo cáo đã gửi, checklist tùy chọn, v.v.).
     */
    public record VerificationSnapshotResponse(
            UUID tienTramId,
            UUID assignedUserId,
            String assignedUserDisplay,
            String authorityContact,
            String verifyStatus,
            String verifyNote,
            String dueAt,
            String priority,
            String assignmentNote,
            String safetyNote,
            List<String> requiredEvidence,
            String recommendation,
            String volunteerReportSubmittedAt,
            Integer checklistDone,
            Integer checklistTotal,
            List<VolunteerChecklistItemSnapshot> volunteerChecklist,
            String volunteerFieldStatus,
            String volunteerPreliminaryConclusion,
            String volunteerDeclarationMatch
    ) {}

    public record CandidateVolunteerResponse(
            UUID userId,
            String fullName,
            String phone,
            String verifiedStatus,
            String availableStatus,
            String areaNote,
            String skillsNote,
            List<String> areaCodes,
            List<String> skillsCodes,
            Double distanceKm,
            int openTaskCount,
            int overdueTaskCount,
            int matchScore,
            String recommendedReason,
            boolean selectable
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
            String sourceChannel,
            String requesterName,
            String contactPhone,
            String contactEmail,
            String contactAddress,
            String contactNote,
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
            String locationNote,
            String deadline,
            List<String> vulnerableGroups,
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
            String verifyNote,
            String dueAt,
            String priority,
            String assignmentNote,
            String safetyNote,
            List<String> requiredEvidence,
            String actionCode
    ) {}

    public record UpsertNeedRequest(
            String kind,
            String name,
            String unit,
            BigDecimal qty,
            BigDecimal amount,
            String note
    ) {}

    public record UpsertEvidenceRequest(
            List<String> imageNames,
            List<String> docNames,
            String note
    ) {}

    public record UpsertRequest(
            String sourceChannel,
            String senderType,
            String displayLevel,
            String contactName,
            String contactPhone,
            String contactEmail,
            String contactAddress,
            String contactNote,
            String title,
            String description,
            String severity,
            String incidentType,
            String addressText,
            BigDecimal lat,
            BigDecimal lng,
            Integer affectedPeople,
            Integer households,
            Boolean urgent,
            List<String> vulnerableGroups,
            String locationNote,
            String deadline,
            String initialStatus,
            UpsertEvidenceRequest evidence,
            List<UpsertNeedRequest> needs,
            String editReasonType,
            String editReasonNote,
            String editedBy
    ) {}
}
