package com.example.cuutro_backend.dtos.admin.reports;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

public final class AdminCampaignReportDtos {
    private AdminCampaignReportDtos() {}

    public record ListStats(
            long totalCount,
            long pendingCount,
            long approvedCount,
            long publishedCount
    ) {}

    public record TabCounts(
            long all,
            long pending,
            long approved,
            long published,
            long rejected
    ) {}

    public record ReportListItem(
            UUID id,
            UUID campaignId,
            String campaignName,
            String campaignStatus,
            String title,
            String summary,
            String reportType,
            String sourceRole,
            String createdBy,
            OffsetDateTime createdAt,
            String status,
            String visibility,
            Integer versionNo,
            Boolean featured,
            Boolean publicSafe,
            OffsetDateTime reviewedAt,
            OffsetDateTime publishedAt,
            AttachmentMeta pdf
    ) {}

    public record AttachmentMeta(
            UUID id,
            String fileUrl,
            String mimeType,
            Long fileSize,
            String originalName
    ) {}

    public record ListResponse(
            ListStats stats,
            TabCounts tabCounts,
            List<ReportListItem> items,
            long total,
            int page,
            int size
    ) {}

    public record AuditRow(
            OffsetDateTime atTime,
            String action,
            String actorName,
            String note
    ) {}

    public record ReportDetail(
            UUID id,
            UUID campaignId,
            String campaignName,
            String campaignStatus,
            String title,
            String summary,
            String publicTitle,
            String publicSummary,
            String reportType,
            String sourceRole,
            String status,
            String visibility,
            int versionNo,
            boolean featured,
            boolean publicSafe,
            String reviewNote,
            String unpublishedReason,
            String createdBy,
            OffsetDateTime createdAt,
            String reviewedBy,
            OffsetDateTime reviewedAt,
            String publishedBy,
            OffsetDateTime publishedAt,
            AttachmentMeta pdf,
            String closeoutSnapshotJson,
            List<AuditRow> audit
    ) {}

    public record CreateFromCampaignRequest(
            String title,
            String summary,
            String reportType,
            boolean includeSignedPdf
    ) {}

    public record CreateResponse(UUID reportId) {}

    public record DecisionRequest(String note) {}

    public record PublishRequest(
            String publicTitle,
            String publicSummary,
            boolean featured,
            String note
    ) {}

    public record UnpublishRequest(
            String reason,
            String note
    ) {}

    public record PublicSafePatchRequest(boolean publicSafe) {}
}

