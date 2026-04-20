package com.example.cuutro_backend.dtos.chiendich;

import java.util.UUID;

public record CampaignCreatedFromRequestResponse(UUID campaignId, String publicSlug, String name) {}
