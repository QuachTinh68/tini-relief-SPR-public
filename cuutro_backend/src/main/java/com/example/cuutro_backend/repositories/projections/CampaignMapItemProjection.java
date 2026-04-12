package com.example.cuutro_backend.repositories.projections;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

public interface CampaignMapItemProjection {
    UUID getId();

    String getName();

    String getStatus();

    String getSupportStatus();

    String getLocation();

    String getAddressText();

    Double getLat();

    Double getLng();

    String getCategoryName();

    String getCategoryCodes();

    String getImageUrl();

    BigDecimal getRequestedAmount();

    BigDecimal getReceivedAmount();

    Long getDonorCount();

    Instant getFundraisingEndAt();

    Instant getUpdatedAt();
}
