package com.example.cuutro_backend.dtos.donggop;

import java.math.BigDecimal;
import java.util.UUID;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record CreateCashDonationRequest(
        @NotNull UUID campaignId,
        @NotNull UUID needId,
        boolean anonymous,
        /** Họ tên khi không ẩn danh (bắt buộc với khách không đăng nhập). */
        String donorDisplayName,
        String message,
        @NotNull @Positive BigDecimal amount
) {
}

