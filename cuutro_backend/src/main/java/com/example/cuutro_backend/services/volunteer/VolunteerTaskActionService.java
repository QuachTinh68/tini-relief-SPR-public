package com.example.cuutro_backend.services.volunteer;

import java.util.Locale;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.example.cuutro_backend.dtos.volunteer.dashboard.VolunteerDashboardDtos.TaskActionResponse;
import com.example.cuutro_backend.security.CurrentUserProvider;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class VolunteerTaskActionService {
    private final JdbcTemplate jdbcTemplate;
    private final CurrentUserProvider currentUserProvider;

    public TaskActionResponse perform(String taskId, String action) {
        currentUserProvider.requireVolunteerOrAdmin();
        UUID userId = currentUserProvider.requireUserId();
        TaskKey key = parseTaskKey(taskId);
        String nextStatus = resolveTargetStatus(action);
        int updated = updateTaskStatus(key, userId, nextStatus);
        if (updated == 0) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy nhiệm vụ hoặc không có quyền");
        }
        return new TaskActionResponse(taskId, action, nextStatus, "Cập nhật trạng thái thành công");
    }

    private int updateTaskStatus(TaskKey key, UUID userId, String status) {
        return switch (key.type) {
            case "FIELD_VERIFY" -> jdbcTemplate.update(
                    "update tien_tram set status = ? where id = ? and assigned_user_id = ?", status, key.refId, userId);
            case "RECEIPT" -> jdbcTemplate.update(
                    "update tiep_nhan set status = ? where id = ? and received_by_user_id = ?", status, key.refId, userId);
            case "FIELD_REPORT" -> jdbcTemplate.update(
                    "update bao_cao_hien_truong set status = ? where id = ? and submitted_by = ?", status, key.refId, userId);
            case "RETURN_HANDOVER" -> jdbcTemplate.update(
                    "update phieu_hoan_tra set status = ? where id = ? and processed_by_user_id = ?", status, key.refId, userId);
            default -> throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Loại nhiệm vụ không hỗ trợ");
        };
    }

    private String resolveTargetStatus(String action) {
        return switch (normalize(action)) {
            case "ACCEPT" -> "ACCEPTED";
            case "START" -> "IN_PROGRESS";
            case "SUBMIT" -> "SUBMITTED";
            case "REPORT-ISSUE" -> "NEED_MORE_INFO";
            default -> throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Hành động không hỗ trợ");
        };
    }

    private TaskKey parseTaskKey(String taskId) {
        if (taskId == null || taskId.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "taskId không hợp lệ");
        }
        int idx = taskId.lastIndexOf('_');
        if (idx <= 0 || idx >= taskId.length() - 1) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "taskId không đúng định dạng");
        }
        return new TaskKey(taskId.substring(0, idx), UUID.fromString(taskId.substring(idx + 1)));
    }

    private String normalize(String text) {
        return text == null ? "" : text.trim().toUpperCase(Locale.ROOT);
    }

    private record TaskKey(String type, UUID refId) {
    }
}

