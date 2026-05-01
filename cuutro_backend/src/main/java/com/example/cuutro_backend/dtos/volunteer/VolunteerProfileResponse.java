package com.example.cuutro_backend.dtos.volunteer;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.UUID;

import com.fasterxml.jackson.databind.JsonNode;

public record VolunteerProfileResponse(
        UUID userId,
        LocalDate dob,
        String addressText,
        String cccdNumber,
        String driverLicenseNo,
        String driverLicenseClass,
        String emergencyName,
        String emergencyPhone,
        String skillsNote,
        String areaNote,
        String experienceNote,
        String availableStatus,
        String verifiedStatus,
        JsonNode skillsCodes,
        JsonNode areaCodes,
        JsonNode availableDays,
        JsonNode availableSlots,
        String preferredShift,
        String skillsOther,
        String areaOther,
        Boolean consentTruth,
        OffsetDateTime updatedAt
) {
}
