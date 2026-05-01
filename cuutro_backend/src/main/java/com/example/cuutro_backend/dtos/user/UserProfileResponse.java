package com.example.cuutro_backend.dtos.user;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.UUID;

public record UserProfileResponse(
        UUID id,
        String role,
        String status,
        String fullName,
        String email,
        String phone,
        String avatarUrl,
        LocalDate dob,
        String address,
        OffsetDateTime createdAt,
        OffsetDateTime updatedAt
) {
}
