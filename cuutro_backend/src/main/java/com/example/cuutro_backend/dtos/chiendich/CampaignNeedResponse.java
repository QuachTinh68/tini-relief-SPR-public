package com.example.cuutro_backend.dtos.chiendich;

import java.math.BigDecimal;
import java.util.UUID;

public record CampaignNeedResponse(
        UUID id,
        String kind,
        String name,
        String unit,
        BigDecimal requiredQty,
        BigDecimal requiredAmount,
        BigDecimal estimatedUnitValue,
        BigDecimal registeredQty,
        BigDecimal receivedQty,
        BigDecimal receivedAmount
) {
}
