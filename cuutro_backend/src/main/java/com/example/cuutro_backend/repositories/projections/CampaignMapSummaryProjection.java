package com.example.cuutro_backend.repositories.projections;

public interface CampaignMapSummaryProjection {
    Long getTotalCampaigns();

    Long getActiveCampaigns();

    Long getTargetReachedCampaigns();

    Long getClosedCampaigns();
}
