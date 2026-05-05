package com.example.cuutro_backend.dtos.volunteer.verification;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

public class VolunteerVerificationDtos {
    public record ListItemResponse(
            UUID requestId,
            String code,
            String title,
            String severity,
            String status,
            String incidentType,
            String area,
            String addressText,
            String contactName,
            String contactPhone,
            Integer affectedPeople,
            Integer households,
            OffsetDateTime deadline,
            Integer confidencePercent,
            OffsetDateTime assignedAt,
            /** ISO timestamp khi volunteer POST submit; admin đọc cùng khóa result_json. */
            String volunteerReportSubmittedAt
    ) {}

    public record ListResponse(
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
            String qty,
            String amount,
            String note
    ) {}

    public record EvidenceItemResponse(
            UUID id,
            String fileUrl,
            String fileName,
            String mimeType,
            Long fileSize,
            /** true nếu uploader_user_id == volunteer đang được giao tiền trạm. */
            Boolean uploadedByVolunteer,
            OffsetDateTime uploadedAt
    ) {}

    public record AuditItemResponse(
            OffsetDateTime atTime,
            String title,
            String note
    ) {}

    /** Checkbox checklist đồng bộ volunteer ↔ admin (result_json.volunteerChecklist). */
    public record VolunteerChecklistItemDto(String code, Boolean done) {}

    public record DetailResponse(
            UUID requestId,
            String code,
            String title,
            String severity,
            String status,
            String contactName,
            String contactPhone,
            String contactEmail,
            String sourceType,
            String addressText,
            String incidentType,
            Integer affectedPeople,
            Integer households,
            String description,
            String adminRequest,
            String verifyStatus,
            String verifyNote,
            String authorityContact,
            String recommendation,
            Integer confidencePercent,
            OffsetDateTime assignedAt,
            OffsetDateTime dueAt,
            /** ISO string khi đã POST báo cáo; rỗng nếu chưa gửi. */
            String volunteerReportSubmittedAt,
            List<NeedItemResponse> needs,
            List<EvidenceItemResponse> evidence,
            List<AuditItemResponse> audit,
            List<VolunteerChecklistItemDto> volunteerChecklist
    ) {}

    public record SaveDraftRequest(
            String verifyNote,
            String recommendation,
            List<VolunteerChecklistItemDto> checklist
    ) {}

    public record SubmitReportRequest(
            String verifyNote,
            String recommendation,
            List<VolunteerChecklistItemDto> checklist
    ) {}

    public record ActionRequest(
            String actionCode,
            String note
    ) {}

    /** Full evidence list after volunteer uploads (same rows as {@link DetailResponse#evidence()}). */
    public record UploadEvidenceResponse(List<EvidenceItemResponse> evidence) {}
}

