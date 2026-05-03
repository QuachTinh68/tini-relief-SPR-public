package com.example.cuutro_backend.repositories.projections;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

public interface CampaignListItemProjection {
    UUID getId();

    String getName();

    String getDescription();

    String getStatus();

    String getSupportStatus();

    Boolean getIsSos();

    Instant getVerifiedAt();

    String getLocation();

    String getCategoryName();

    String getImageUrl();

    Instant getFundraisingStartAt();

    Instant getFundraisingEndAt();

    Instant getCreatedAt();

    BigDecimal getRequestedAmount();

    BigDecimal getReceivedAmount();

    Long getDonorCount();
}
