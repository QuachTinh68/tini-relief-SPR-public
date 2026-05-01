package com.example.cuutro_backend.dtos.auth;

public record AuthResponse(
        String accessToken,
        long accessTokenExpiresInSeconds,
        String refreshToken,
        long refreshTokenExpiresInSeconds,
        String tokenType,
        String message,
        AuthUserResponse user
) {
}
