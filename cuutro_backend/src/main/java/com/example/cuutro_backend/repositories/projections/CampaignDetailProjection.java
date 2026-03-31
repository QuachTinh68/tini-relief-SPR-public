package com.example.cuutro_backend.repositories.projections;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

public interface CampaignDetailProjection {
    UUID getId();

    String getName();

    String getDescription();

    String getImageUrl();

    String getStatus();

    String getPublicSlug();

    Instant getFundraisingEndAt();

    Instant getCreatedAt();

    BigDecimal getRequestedAmount();

    BigDecimal getReceivedAmount();

    Long getDonorCount();
}
