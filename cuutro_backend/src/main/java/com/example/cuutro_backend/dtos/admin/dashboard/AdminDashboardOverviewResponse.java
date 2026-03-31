package com.example.cuutro_backend.dtos.admin.dashboard;

import java.util.List;

public record AdminDashboardOverviewResponse(
        KpiSummary kpi,
        List<TimelinePoint> timeline,
        List<CampaignStatusPoint> campaignStatus,
        List<QuarterPoint> quarterCampaigns,
        List<NeedGapPoint> topNeeds,
        List<ContributionPoint> contributionStructure,
        List<InventoryPoint> inventories,
        List<AssetReturnPoint> assetReturns,
        List<TaskPoint> todayTasks,
        List<ActivityPoint> activities,
        List<TopDonorPoint> topDonors,
        List<String> warnings
) {
    public record KpiSummary(
            long pendingRequests,
            long activeCampaigns,
            double totalSupportValue,
            long recordedCashDonations,
            long shippingLots,
            long assetsNeedReturn
    ) {}

    public record TimelinePoint(
            String periodKey,
            String periodLabel,
            long donationCount,
            long anonymousCount,
            long publicCount,
            double donationValue
    ) {}

    public record CampaignStatusPoint(
            String key,
            String label,
            long value
    ) {}

    public record QuarterPoint(
            String quarter,
            long value
    ) {}

    public record NeedGapPoint(
            String label,
            double required,
            double supported,
            double missing
    ) {}

    public record ContributionPoint(
            String key,
            String label,
            double value
    ) {}

    public record InventoryPoint(
            String name,
            double totalIn,
            double totalOut,
            double stock
    ) {}

    public record AssetReturnPoint(
            String key,
            String label,
            long value
    ) {}

    public record TaskPoint(
            String title,
            String note
    ) {}

    public record ActivityPoint(
            String time,
            String content,
            String group
    ) {}

    public record TopDonorPoint(
            long rank,
            String donor,
            String type,
            long turns,
            double totalValue,
            String latest
    ) {}
}

