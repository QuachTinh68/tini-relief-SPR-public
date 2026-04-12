package com.example.cuutro_backend.dtos.donggop;

import java.math.BigDecimal;

public record MyDonationSummaryResponse(
        int totalCampaigns,
        int totalTurns,
        int processingCount,
        int completedCampaigns,
        BigDecimal totalValue
) {
}
