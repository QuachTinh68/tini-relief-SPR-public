package com.example.cuutro_backend.dtos.publicabout;

import java.util.List;

public record PublicAboutOverviewResponse(
        Metrics metrics,
        List<ContributionTypePoint> contributionTypes,
        List<EcosystemRolePoint> ecosystemRoles,
        List<CampaignRolePoint> campaignRoles,
        PlatformStats platformStats
) {
    public record Metrics(
            int contributionTypeCount,
            int coordinationRoleGroupCount,
            int workflowStepCount
    ) {}

    public record ContributionTypePoint(
            String code,
            String label,
            long donationLineCount
    ) {}

    public record EcosystemRolePoint(
            String code,
            String label,
            String shortLabel,
            long participantCount
    ) {}

    public record CampaignRolePoint(
            String code,
            String name
    ) {}

    public record PlatformStats(
            long totalCampaigns,
            long activeCampaigns,
            long totalDonations,
            long totalReliefRequests,
            long verifiedVolunteers
    ) {}
}
