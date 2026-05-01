package com.example.cuutro_backend.dtos.volunteer;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

public record VolunteerProfileViewResponse(
        UUID userId,
        String role,
        String fullName,
        String email,
        String phone,
        LocalDate dob,
        String status,
        String avatarUrl,
        OffsetDateTime updatedAt,
        VolunteerDetails volunteer,
        List<VolunteerAttachmentItem> files,
        List<SupportRequestHistoryItem> supportRequests
) {
    public record VolunteerDetails(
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
            List<String> skillsCodes,
            String skillsOther,
            List<String> areaCodes,
            String areaOther,
            List<String> availableDays,
            List<String> availableSlots,
            String preferredShift,
            OffsetDateTime consentsAcceptedAt
    ) {
    }

    public record VolunteerAttachmentItem(
            UUID id,
            String attachmentType,
            String originalName,
            String fileUrl,
            String mimeType,
            Boolean isPublic,
            OffsetDateTime createdAt
    ) {
    }

    public record SupportRequestHistoryItem(
            UUID id,
            String code,
            String title,
            String status,
            String severity,
            String addressText,
            OffsetDateTime createdAt
    ) {
    }
}
