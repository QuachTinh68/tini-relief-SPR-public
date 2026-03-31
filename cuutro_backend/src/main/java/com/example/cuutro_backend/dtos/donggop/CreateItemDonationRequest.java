package com.example.cuutro_backend.dtos.donggop;

import java.util.List;
import java.util.UUID;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

public record CreateItemDonationRequest(
        @NotNull UUID campaignId,
        boolean anonymous,
        String message,
        @NotEmpty @Valid List<ItemLine> items
) {
    public record ItemLine(
            @NotNull UUID needId,
            @NotNull java.math.BigDecimal qty,
            String unit,
            String note
    ) {
    }
}

