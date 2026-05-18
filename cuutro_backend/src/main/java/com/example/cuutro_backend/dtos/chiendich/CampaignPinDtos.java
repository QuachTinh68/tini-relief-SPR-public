package com.example.cuutro_backend.dtos.chiendich;

import java.util.List;
import java.util.UUID;

public final class CampaignPinDtos {

    private CampaignPinDtos() {
    }

    public record CampaignPinRequest(boolean pinned) {
    }

    public record CampaignPinnedIdsResponse(List<UUID> ids) {
    }

    public record CampaignPinStateResponse(UUID campaignId, boolean pinned) {
    }
}
