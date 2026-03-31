package com.example.cuutro_backend.repositories.projections;

import java.math.BigDecimal;
import java.util.UUID;

public interface CampaignNeedProjection {
    UUID getId();

    String getKind();

    String getName();

    String getUnit();

    BigDecimal getRequiredQty();

    BigDecimal getRequiredAmount();

    BigDecimal getEstimatedUnitValue();

    BigDecimal getRegisteredQty();

    BigDecimal getReceivedQty();

    BigDecimal getReceivedAmount();
}
