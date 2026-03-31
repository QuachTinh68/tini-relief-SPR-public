package com.example.cuutro_backend.dtos.auth;

public record AuthResponse(
        String refreshToken,
        String tokenType,
        long refreshTokenExpiresInSeconds,
        String message,
        AuthUserResponse user
) {
}
