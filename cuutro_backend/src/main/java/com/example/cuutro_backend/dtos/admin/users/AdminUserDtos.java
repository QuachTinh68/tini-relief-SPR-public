package com.example.cuutro_backend.dtos.admin.users;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

public final class AdminUserDtos {
    private AdminUserDtos() {
    }

    public record ListResponse(
            StatsResponse stats,
            List<ListItemResponse> items,
            long total,
            int page,
            int size
    ) {
    }

    public record StatsResponse(
            long totalCount,
            long activeCount,
            long actionRequiredCount,
            long suspendedCount,
            long pendingVerifyCount,
            long needMoreInfoCount
    ) {
    }

    public record ListItemResponse(
            UUID id,
            String code,
            String fullName,
            String email,
            String phone,
            String role,
            String status,
            String verifiedStatus,
            OffsetDateTime updatedAt
    ) {
    }

    public record DetailResponse(
            UUID id,
            String code,
            String fullName,
            String email,
            String phone,
            String role,
            String status,
            LocalDate dob,
            String addressText,
            String notes,
            OffsetDateTime createdAt,
            OffsetDateTime updatedAt,
            ActivityStats activityStats,
            VolunteerProfile volunteerProfile,
            List<AttachmentItem> files,
            List<SupportRequestHistoryItem> supportRequests
    ) {
    }

    public record ActivityStats(
            long requestsCount,
            long donationsCount,
            long missionsCount,
            BigDecimal totalDonatedAmount
    ) {
    }

    public record VolunteerProfile(
            String verifiedStatus,
            String availableStatus,
            String cccdNumber,
            String driverLicenseNo,
            String emergencyName,
            String emergencyPhone,
            String skillsNote,
            String areaNote,
            List<String> skillsCodes,
            List<String> areaCodes,
            OffsetDateTime updatedAt
    ) {
    }

    public record AttachmentItem(
            UUID id,
            String attachmentType,
            String originalName,
            String fileUrl,
            String mimeType,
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

    public record UpsertRequest(
            String fullName,
            String email,
            String phone,
            LocalDate dob,
            String addressText,
            String notes,
            String role,
            String status,
            String systemPassword,
            VolunteerUpsert volunteer
    ) {
    }

    public record VolunteerUpsert(
            String verifiedStatus,
            String availableStatus,
            String cccdNumber,
            String driverLicenseNo,
            String emergencyName,
            String emergencyPhone,
            String skillsNote,
            String areaNote,
            List<String> skillsCodes,
            List<String> areaCodes
    ) {
    }

    public record UpdateStatusRequest(
            String status,
            String reason
    ) {
    }

    public record VerifyVolunteerRequest(
            String verifiedStatus,
            String availableStatus,
            String note
    ) {
    }
}
