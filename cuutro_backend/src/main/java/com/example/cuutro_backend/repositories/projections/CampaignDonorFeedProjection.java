package com.example.cuutro_backend.repositories.projections;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

public interface CampaignDonorFeedProjection {
    UUID getId();

    Instant getCreatedAt();

    String getDonorName();

    BigDecimal getVerifiedCash();

    String getFirstItemKind();

    BigDecimal getFirstItemQty();

    String getFirstItemUnit();

    String getFirstNeedLabel();
}
