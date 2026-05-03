package com.example.cuutro_backend.dtos.volunteer.schedule;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

/**
 * Volunteer calendar API (Lịch phân công).
 */
public final class VolunteerScheduleDtos {

    private VolunteerScheduleDtos() {
    }

    /**
     * Row materialized from JDBC before calendar UI status mapping.
     */
    public record ScheduleEventJdbcRow(
            String id,
            String taskType,
            String uiType,
            String refType,
            UUID refUuid,
            UUID yeuCauId,
            UUID campaignId,
            String title,
            String campaignName,
            String locationText,
            OffsetDateTime startAt,
            OffsetDateTime endAt,
            String dbStatus,
            String priority,
            String contact,
            String note,
            String sourceHint,
            Double lat,
            Double lng
    ) {
    }

    public record ScheduleEventResponse(
            String id,
            String taskType,
            String uiType,
            String refType,
            String refId,
            String yeuCauId,
            String campaignId,
            String title,
            String campaignName,
            String location,
            OffsetDateTime startAt,
            OffsetDateTime endAt,
            String status,
            String priority,
            String contact,
            String adminNote,
            List<String> requiredEvidence,
            String sourceHint,
            Double lat,
            Double lng
    ) {
    }
}
