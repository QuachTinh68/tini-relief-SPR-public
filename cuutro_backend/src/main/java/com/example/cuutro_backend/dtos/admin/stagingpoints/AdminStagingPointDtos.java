package com.example.cuutro_backend.dtos.admin.stagingpoints;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

public final class AdminStagingPointDtos {
    private AdminStagingPointDtos() {
    }

    public record ListResponse(
            Stats stats,
            List<ListItem> items,
            long total,
            int page,
            int size
    ) {
    }

    public record Stats(
            long totalCount,
            long activeCount,
            long setupCount
    ) {
    }

    public record ListItem(
            UUID id,
            String name,
            String addressText,
            /** Số chiến dịch gắn với điểm (gán trực tiếp trên {@code diem_tap_ket} hoặc qua {@code tiep_nhan}). */
            int campaignCount,
            String volunteerName,
            String volunteerPhone,
            OffsetDateTime lastReceivedAt
    ) {
    }

    /** Danh sách chiến dịch cho ô lọc / form (id + tên). */
    public record CampaignOption(
            UUID id,
            String name
    ) {
    }

    public record DetailResponse(
            UUID id,
            String name,
            String addressText,
            BigDecimal lat,
            BigDecimal lng,
            String contactName,
            String contactPhone,
            BigDecimal capacityTons,
            String note,
            /** true khi điểm đã có tiếp nhận theo chiến dịch ({@code tiep_nhan}) — lúc đó bắt buộc volunteer. */
            boolean requiresVolunteer,
            List<CampaignLink> campaignLinks,
            List<StockItem> stockItems
    ) {
    }

    public record CampaignLink(
            UUID campaignId,
            String campaignName,
            String campaignStatus,
            String roleCode,
            BigDecimal allocationTons,
            int allocationPercent
    ) {
    }

    public record StockItem(
            UUID itemId,
            String itemName,
            String unit,
            BigDecimal qty,
            List<StockAllocation> allocations
    ) {
    }

    public record StockAllocation(
            UUID campaignId,
            String campaignName,
            BigDecimal qty,
            int percent
    ) {
    }

    public record UpsertRequest(
            UUID campaignId,
            String name,
            String addressText,
            BigDecimal lat,
            BigDecimal lng,
            String contactName,
            String contactPhone,
            BigDecimal capacityTons,
            String note
    ) {
    }
}
