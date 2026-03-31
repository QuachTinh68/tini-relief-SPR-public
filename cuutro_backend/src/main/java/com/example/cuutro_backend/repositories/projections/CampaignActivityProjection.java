package com.example.cuutro_backend.repositories.projections;

import java.time.Instant;
import java.util.UUID;

public interface CampaignActivityProjection {
    UUID getId();

    String getTitle();

    String getDescription();

    Instant getCreatedAt();

    Instant getStartAt();
}
