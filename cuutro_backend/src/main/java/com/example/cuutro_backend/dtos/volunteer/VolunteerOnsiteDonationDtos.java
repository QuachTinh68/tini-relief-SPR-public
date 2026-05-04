package com.example.cuutro_backend.dtos.volunteer;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

public class VolunteerOnsiteDonationDtos {
    public record CreateOnsiteDonationRequest(
            @NotNull UUID campaignId,
            boolean anonymous,
            String donorName,
            @NotNull @NotEmpty String donorPhone,
            String message,
            @NotEmpty @Valid List<ItemLine> items
    ) {
        public record ItemLine(
                @NotNull UUID needId,
                @NotNull @NotEmpty String kind,
                @NotNull BigDecimal qty,
                String unit,
                String note
        ) {
        }
    }

    public record CreateOnsiteDonationResponse(
            UUID donationId
    ) {
    }
}

