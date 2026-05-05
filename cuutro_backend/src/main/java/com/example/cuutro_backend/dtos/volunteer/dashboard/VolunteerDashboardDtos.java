package com.example.cuutro_backend.dtos.volunteer.dashboard;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

public final class VolunteerDashboardDtos {
    private VolunteerDashboardDtos() {
    }

    public record VolunteerDashboardResponse(
            VolunteerProfileSummary profile,
            VolunteerKpis kpis,
            List<VolunteerTaskDto> tasksToday,
            List<VolunteerTaskDto> urgentTasks,
            List<VerificationSummary> recentVerifications,
            List<AdminReminder> reminders,
            List<VolunteerMapPin> mapPins,
            OperationStatus operationStatus,
            VolunteerChartData charts
    ) {
    }

    public record VolunteerProfileSummary(
            UUID userId,
            String fullName,
            String role,
            String verifiedStatus,
            String availableStatus
    ) {
    }

    public record VolunteerKpis(
            int verificationNeededCount,
            int managementNeededCount,
            int closeoutReportNeededCount,
            int overdueCount,
            int pendingAdminCount,
            int completedCount
    ) {
    }

    public record VolunteerTaskDto(
            String id,
            String type,
            UUID refId,
            String title,
            String status,
            String priority,
            String locationName,
            String addressText,
            Double lat,
            Double lng,
            OffsetDateTime dueAt,
            boolean evidenceRequired
    ) {
    }

    public record VerificationSummary(
            String code,
            String title,
            String severity,
            String status
    ) {
    }

    public record AdminReminder(
            String title,
            String note,
            OffsetDateTime atTime
    ) {
    }

    public record VolunteerMapPin(
            String id,
            String taskId,
            String type,
            String title,
            String address,
            Double lat,
            Double lng,
            String priority
    ) {
    }

    public record OperationStatus(
            String region,
            String readiness,
            String checklist,
            String emergencyContact
    ) {
    }

    public record VolunteerChartData(
            List<ProgressPoint> progress,
            List<TaskTypePoint> taskTypes,
            List<SimplePoint> taskStatuses,
            List<SimplePoint> receiptCampaigns
    ) {
    }

    /** Progress snapshot for a time window (e.g. today / 7 days). */
    public record ProgressPoint(String label, int total, int done, int submitted) {
    }

    public record TaskTypePoint(String type, int value) {
    }

    public record SimplePoint(String label, int value) {
    }

    public record NotificationItem(
            UUID id,
            String title,
            String body,
            boolean unread,
            OffsetDateTime createdAt
    ) {
    }

    public record TaskActionResponse(
            String taskId,
            String action,
            String status,
            String message
    ) {
    }
}

