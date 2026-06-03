package com.example.cuutro_backend.dtos.auth;

import java.util.UUID;

public record AuthUserResponse(
        UUID id,
        String fullName,
        String email,
        String phone,
        String role,
        String avatarUrl
) {
}
