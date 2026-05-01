package com.example.cuutro_backend.dtos.admin.campaigns;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

public final class AdminCampaignDtos {

    private AdminCampaignDtos() {
    }

    public record AdminCampaignDetailResponse(
            CampaignCore campaign,
            YeuCauBlock yeuCau,
            List<NeedLine> priorityNeeds,
            List<TeamMember> team,
            OpenChecklist checklist,
            LastOpenNotification lastOpenNotification,
            List<MailRecipient> mailRecipients,
            List<StagingPointOption> stagingPointOptions,
            List<StagingPointOption> stagingPoints
    ) {
    }

    public record CampaignCore(
            UUID id,
            String name,
            String description,
            String publicSlug,
            String status,
            Instant fundraisingStartAt,
            Instant fundraisingEndAt,
            String coverImageUrl,
            BigDecimal targetAmount,
            UUID primaryCategoryId,
            int stagingPointCount,
            int reliefPointCount,
            String categoryLabel,
            String areaLabel
    ) {
    }

    public record YeuCauBlock(
            UUID id,
            String shortId,
            String contactLine,
            String requesterDisplay,
            java.math.BigDecimal lat,
            java.math.BigDecimal lng
    ) {
    }

    public record NeedLine(
            UUID id,
            String name,
            String unit,
            BigDecimal requiredAmount,
            BigDecimal requiredQty,
            String kind
    ) {
    }

    public record TeamMember(
            UUID userId,
            String fullName,
            String email,
            String roleCode,
            String roleName
    ) {
    }

    public record OpenChecklist(
            boolean hasName,
            boolean hasValidSchedule,
            boolean hasNeeds,
            boolean hasTeam,
            boolean hasOperationPoints,
            boolean isReadyStatus
    ) {
        public boolean allOk() {
            return hasName && hasValidSchedule && hasNeeds && hasTeam && hasOperationPoints && isReadyStatus;
        }
    }

    public record LastOpenNotification(
            UUID id,
            String status,
            Instant triggeredAt,
            Integer recipientCount,
            Integer successCount,
            Integer failedCount
    ) {
    }

    public record MailRecipient(
            UUID userId,
            String fullName,
            String email,
            String accountRole,
            boolean assignedToCampaign,
            Double lat,
            Double lng,
            String addressHint
    ) {
    }

    public record StagingPointOption(
            UUID id,
            String name,
            String addressText,
            UUID campaignId,
            String campaignName,
            boolean assignedToThisCampaign
    ) {
    }

    public record AdminCampaignPatchRequest(
            String name,
            String description,
            String publicSlug,
            String status,
            Instant fundraisingStartAt,
            Instant fundraisingEndAt
    ) {
    }

    public record CampaignOpenResponse(
            UUID campaignId,
            String status,
            Instant openedAt
    ) {
    }

    public record CampaignOpenNotificationRequest(
            List<UUID> recipientUserIds,
            String subject,
            String customMessage,
            String signatureMode,
            boolean includeSignedPdf,
            boolean sendTestToSelf,
            boolean sendCopyToSelf,
            boolean saveAuditLog,
            String signaturePngBase64
    ) {
    }

    public record CampaignOpenNotificationResponse(
            UUID notificationId,
            String status,
            int recipientCount,
            int successCount,
            int failedCount,
            String verifyToken,
            String documentHash
    ) {
    }

    public record CampaignCoverUploadResponse(
            String coverImageUrl
    ) {
    }

    public record CampaignStagingPointLinkRequest(
            UUID stagingPointId,
            boolean forceReassign
    ) {
    }

    public record CategoryOption(
            UUID id,
            String name
    ) {
    }

    public record CampaignPrimaryCategorySetRequest(
            UUID categoryId
    ) {
    }

    public record CampaignNeedRow(
            UUID id,
            String kind,
            String name,
            String unit,
            BigDecimal requiredQty,
            BigDecimal requiredAmount,
            Integer priority,
            String status
    ) {
    }

    public record CampaignNeedUpsertRequest(
            String kind,
            String name,
            String unit,
            BigDecimal requiredQty,
            BigDecimal requiredAmount,
            Integer priority
    ) {
    }

    public record RequestNeedRow(
            UUID id,
            String kind,
            String name,
            String unit,
            BigDecimal qty,
            BigDecimal amount,
            String note
    ) {
    }

    public record RequestNeedUpsertRequest(
            String kind,
            String name,
            String unit,
            BigDecimal qty,
            BigDecimal amount,
            String note
    ) {
    }
}
