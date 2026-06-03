package com.example.cuutro_backend.dtos.volunteer;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

public class VolunteerOnsiteDonationDtos {
    public record CreateOnsiteDonationRequest(
            @NotNull(message = "Vui lòng chọn chiến dịch.") UUID campaignId,
            boolean anonymous,
            String donorName,
            @NotNull(message = "Vui lòng nhập số điện thoại.") @NotEmpty(message = "Vui lòng nhập số điện thoại.") String donorPhone,
            String message,
            @NotEmpty(message = "Vui lòng thêm ít nhất một hạng mục.") @Valid List<ItemLine> items
    ) {
        public record ItemLine(
                @NotNull(message = "Vui lòng chọn hạng mục của chiến dịch.") UUID needId,
                @NotNull(message = "Thiếu loại hạng mục.") @NotEmpty(message = "Thiếu loại hạng mục.") String kind,
                @NotNull(message = "Vui lòng nhập số lượng hoặc số tiền lớn hơn 0.") BigDecimal qty,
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

