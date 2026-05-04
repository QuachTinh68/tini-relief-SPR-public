package com.example.cuutro_backend.repositories.projections;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

public interface CampaignDonorLedgerProjection {
    UUID getDonationId();

    Instant getCreatedAt();

    String getDonationStatus();

    String getDonorName();

    BigDecimal getDisplayCash();

    String getCashPaymentStatus();

    Instant getCashPaidAt();

    String getFirstItemKind();

    UUID getFirstNeedId();

    String getFirstNeedLabel();

    BigDecimal getFirstPledgedQty();

    String getFirstUnit();

    BigDecimal getFirstPledgedAmount();
}

