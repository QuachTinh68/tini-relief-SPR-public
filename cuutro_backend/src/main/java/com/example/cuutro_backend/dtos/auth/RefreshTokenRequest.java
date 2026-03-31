package com.example.cuutro_backend.dtos.auth;

import jakarta.validation.constraints.NotBlank;

public record RefreshTokenRequest(
        @NotBlank(message = "Refresh token là bắt buộc")
        String refreshToken
) {
}
