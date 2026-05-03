package com.example.cuutro_backend.services.volunteer;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;

import org.springframework.stereotype.Service;

import com.example.cuutro_backend.dtos.volunteer.schedule.VolunteerScheduleDtos.ScheduleEventJdbcRow;
import com.example.cuutro_backend.dtos.volunteer.schedule.VolunteerScheduleDtos.ScheduleEventResponse;
import com.example.cuutro_backend.repositories.volunteer.VolunteerScheduleJdbcRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class VolunteerScheduleService {
    private static final Set<String> WAITING_ADMIN = Set.of(
            "SUBMITTED",
            "RECEIVED_PENDING_CONFIRM",
            "RETURNED_PENDING_CONFIRM",
            "PENDING_ADMIN",
            "ADMIN_PENDING"
    );

    private static final Set<String> TERMINAL = Set.of(
            "ADMIN_VERIFIED",
            "VERIFIED",
            "APPROVED",
            "CLOSED",
            "COMPLETED",
            "DONE",
            "RETURNED_CONFIRMED",
            "ARCHIVED",
            "CANCELLED",
            "ADMIN_REJECTED",
            "REJECTED"
    );

    private final VolunteerScheduleJdbcRepository repository;

    public List<ScheduleEventResponse> listEvents(UUID userId) {
        OffsetDateTime now = OffsetDateTime.now();
        return repository.findEvents(userId).stream().map(r -> toResponse(r, now)).toList();
    }

    private ScheduleEventResponse toResponse(ScheduleEventJdbcRow r, OffsetDateTime now) {
        String st = mapCalendarStatus(r.dbStatus(), r.uiType(), r.startAt(), r.endAt(), now);
        return new ScheduleEventResponse(
                r.id(),
                r.taskType(),
                r.uiType(),
                r.refType(),
                r.refUuid().toString(),
                r.yeuCauId() == null ? null : r.yeuCauId().toString(),
                r.campaignId() == null ? null : r.campaignId().toString(),
                r.title(),
                r.campaignName(),
                r.locationText(),
                r.startAt(),
                r.endAt(),
                st,
                r.priority(),
                r.contact(),
                r.note(),
                requiredEvidence(r.uiType()),
                r.sourceHint(),
                r.lat(),
                r.lng()
        );
    }

    private String mapCalendarStatus(String dbStatus, String uiType, OffsetDateTime startAt,
            OffsetDateTime endAt, OffsetDateTime now) {
        String s = dbStatus == null ? "" : dbStatus.toUpperCase(Locale.ROOT);
        String ui = uiType == null ? "" : uiType.toUpperCase(Locale.ROOT);

        if ("CAMPAIGN".equals(ui) || "CAMPAIGN_MANAGE".equals(ui)) {
            if ("ARCHIVED".equals(s) || "CLOSED".equals(s)) return "DONE";
            if (s.contains("DRAFT")) return "ASSIGNED";
            return "IN_PROGRESS";
        }

        if (isTerminal(s)) return "DONE";
        if (WAITING_ADMIN.contains(s)) return "SUBMITTED";

        boolean overdue = endAt != null && now.isAfter(endAt) && !WAITING_ADMIN.contains(s);
        if (overdue && !isTerminal(s)) return "OVERDUE";

        if ("IN_PROGRESS".equals(s) || "FIELD_VERIFYING".equals(s) || "ACCEPTED".equals(s)) return "IN_PROGRESS";
        if ("ASSIGNED".equals(s)) return "ASSIGNED";

        if (startAt != null && now.isBefore(startAt)) return "ASSIGNED";
        return "ASSIGNED";
    }

    private boolean isTerminal(String s) {
        return TERMINAL.contains(s);
    }

    private List<String> requiredEvidence(String uiType) {
        String u = uiType == null ? "" : uiType.toUpperCase(Locale.ROOT);
        return switch (u) {
            case "VERIFY" -> List.of("Ảnh hiện trường", "GPS/check-in", "Xác nhận địa phương");
            case "RECEIPT" -> List.of("Ảnh minh chứng hàng", "Biên nhận tiếp nhận");
            case "REPORT" -> List.of("Nội dung báo cáo", "Ảnh/minh chứng hiện trường");
            case "DELIVERY" -> List.of("Biên bản bàn giao", "Ảnh tài sản");
            case "CAMPAIGN", "CAMPAIGN_MANAGE" -> List.of("Báo cáo hoạt động", "Minh chứng phân phối (theo chỉ đạo Admin)");
            default -> List.of();
        };
    }
}
