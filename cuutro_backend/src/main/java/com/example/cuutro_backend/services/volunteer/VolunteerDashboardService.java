package com.example.cuutro_backend.services.volunteer;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.example.cuutro_backend.dtos.volunteer.dashboard.VolunteerDashboardDtos.AdminReminder;
import com.example.cuutro_backend.dtos.volunteer.dashboard.VolunteerDashboardDtos.ChartPoint;
import com.example.cuutro_backend.dtos.volunteer.dashboard.VolunteerDashboardDtos.NotificationItem;
import com.example.cuutro_backend.dtos.volunteer.dashboard.VolunteerDashboardDtos.OperationStatus;
import com.example.cuutro_backend.dtos.volunteer.dashboard.VolunteerDashboardDtos.TaskActionResponse;
import com.example.cuutro_backend.dtos.volunteer.dashboard.VolunteerDashboardDtos.TaskTypePoint;
import com.example.cuutro_backend.dtos.volunteer.dashboard.VolunteerDashboardDtos.VolunteerChartData;
import com.example.cuutro_backend.dtos.volunteer.dashboard.VolunteerDashboardDtos.VolunteerDashboardResponse;
import com.example.cuutro_backend.dtos.volunteer.dashboard.VolunteerDashboardDtos.VolunteerKpis;
import com.example.cuutro_backend.dtos.volunteer.dashboard.VolunteerDashboardDtos.VolunteerMapPin;
import com.example.cuutro_backend.dtos.volunteer.dashboard.VolunteerDashboardDtos.VolunteerTaskDto;
import com.example.cuutro_backend.repositories.volunteer.VolunteerAssignedCampaignJdbcRepository;
import com.example.cuutro_backend.repositories.volunteer.VolunteerCampaignCloseoutJdbcRepository;
import com.example.cuutro_backend.repositories.volunteer.VolunteerDashboardJdbcRepository;
import com.example.cuutro_backend.security.CurrentUserProvider;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class VolunteerDashboardService {
    private final CurrentUserProvider currentUserProvider;
    private final VolunteerDashboardJdbcRepository repository;
    private final VolunteerAssignedCampaignJdbcRepository volunteerAssignedCampaignJdbcRepository;
    private final VolunteerCampaignCloseoutJdbcRepository volunteerCampaignCloseoutJdbcRepository;
    private final VolunteerTaskActionService taskActionService;

    public VolunteerDashboardResponse getDashboard() {
        currentUserProvider.requireVolunteerOrAdmin();
        UUID userId = currentUserProvider.requireUserId();
        var profile = repository.findProfile(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy hồ sơ volunteer"));
        List<VolunteerTaskDto> tasks = repository.findTasks(userId);
        List<VolunteerTaskDto> urgent = tasks.stream().filter(t -> isUrgent(t.priority())).limit(5).toList();
        List<VolunteerTaskDto> today = tasks.stream().limit(8).toList();
        List<VolunteerMapPin> pins = tasks.stream()
                .filter(t -> t.lat() != null && t.lng() != null)
                .map(t -> new VolunteerMapPin(t.refId().toString(), t.id(), t.type(), t.title(), t.addressText(), t.lat(), t.lng(), t.priority()))
                .toList();
        int closeoutNeedReport = volunteerCampaignCloseoutJdbcRepository.countVolunteerCloseoutNeedingReport(userId);
        int managedCampaigns = volunteerAssignedCampaignJdbcRepository.countAssignedCampaigns(userId);
        VolunteerKpis kpis = buildKpis(tasks, closeoutNeedReport, managedCampaigns);
        return new VolunteerDashboardResponse(
                profile,
                kpis,
                today,
                urgent,
                repository.findRecentVerifications(userId),
                defaultReminders(repository.findReminders(userId)),
                pins,
                new OperationStatus("Theo khu vực được phân công", "Sẵn sàng", "Đủ thiết bị cơ bản", "Admin điều phối"),
                buildChart(tasks)
        );
    }

    public List<VolunteerTaskDto> getMyTasks(String status, String type) {
        currentUserProvider.requireVolunteerOrAdmin();
        return repository.findTasks(currentUserProvider.requireUserId()).stream()
                .filter(t -> status == null || status.isBlank() || status.equalsIgnoreCase(t.status()))
                .filter(t -> type == null || type.isBlank() || type.equalsIgnoreCase(t.type()))
                .toList();
    }

    @Transactional
    public TaskActionResponse acceptTask(String taskId) { return taskActionService.perform(taskId, "accept"); }
    @Transactional
    public TaskActionResponse startTask(String taskId) { return taskActionService.perform(taskId, "start"); }
    @Transactional
    public TaskActionResponse submitTask(String taskId) { return taskActionService.perform(taskId, "submit"); }
    @Transactional
    public TaskActionResponse reportIssue(String taskId) { return taskActionService.perform(taskId, "report-issue"); }

    public List<NotificationItem> getNotifications() {
        currentUserProvider.requireVolunteerOrAdmin();
        return repository.findNotifications(currentUserProvider.requireUserId());
    }

    public void markNotificationRead(UUID id) {
        currentUserProvider.requireVolunteerOrAdmin();
        if (repository.markNotificationRead(currentUserProvider.requireUserId(), id) == 0) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy thông báo");
        }
    }

    public void readAllNotifications() {
        currentUserProvider.requireVolunteerOrAdmin();
        repository.markAllNotificationsRead(currentUserProvider.requireUserId());
    }

    private VolunteerKpis buildKpis(List<VolunteerTaskDto> tasks, int closeoutReportNeededCount, int managedCampaignCount) {
        OffsetDateTime now = OffsetDateTime.now();
        int verificationNeeded = (int) tasks.stream()
                .filter(t -> "FIELD_VERIFY".equals(t.type()))
                .filter(t -> needsVolunteerAction(t.status()))
                .count();
        int overdue = (int) tasks.stream()
                .filter(t -> t.dueAt() != null && t.dueAt().isBefore(now))
                .filter(t -> !isVolunteerCompleted(t.status()) && !isCancelledLike(t.status()))
                .count();
        int pendingAdmin = (int) tasks.stream()
                .filter(t -> isPendingAdminReview(t.status()))
                .count();
        int completed = (int) tasks.stream()
                .filter(t -> isVolunteerCompleted(t.status()))
                .count();
        return new VolunteerKpis(
                verificationNeeded,
                managedCampaignCount,
                closeoutReportNeededCount,
                overdue,
                pendingAdmin,
                completed);
    }

    /** Nhiệm vụ còn việc phía TNV (chưa gửi admin, chưa hoàn tất / huỷ). */
    private boolean needsVolunteerAction(String status) {
        return !isVolunteerCompleted(status) && !isCancelledLike(status) && !isPendingAdminReview(status);
    }

    private boolean isPendingAdminReview(String status) {
        String normalized = status == null ? "" : status.trim().toUpperCase(Locale.ROOT);
        return "SUBMITTED".equals(normalized);
    }

    private boolean isVolunteerCompleted(String status) {
        String normalized = status == null ? "" : status.trim().toUpperCase(Locale.ROOT);
        return "ADMIN_VERIFIED".equals(normalized)
                || "APPROVED".equals(normalized)
                || "CLOSED".equals(normalized)
                || "COMPLETED".equals(normalized)
                || "VERIFIED".equals(normalized);
    }

    private boolean isCancelledLike(String status) {
        String normalized = status == null ? "" : status.trim().toUpperCase(Locale.ROOT);
        return "CANCELLED".equals(normalized)
                || "ADMIN_REJECTED".equals(normalized)
                || "REJECTED".equals(normalized);
    }

    private VolunteerChartData buildChart(List<VolunteerTaskDto> tasks) {
        int done = (int) tasks.stream().filter(t -> isDoneLike(t.status())).count();
        int submitted = (int) tasks.stream().filter(t -> "SUBMITTED".equalsIgnoreCase(t.status())).count();
        return new VolunteerChartData(
                List.of(new ChartPoint("Hôm nay", done, submitted), new ChartPoint("7 ngày", done * 3, submitted * 3)),
                List.of(
                        new TaskTypePoint("Xác minh", (int) tasks.stream().filter(t -> "FIELD_VERIFY".equals(t.type())).count()),
                        new TaskTypePoint("Tiếp nhận", (int) tasks.stream().filter(t -> "RECEIPT".equals(t.type())).count()),
                        new TaskTypePoint("Hiện trường", (int) tasks.stream().filter(t -> "FIELD_REPORT".equals(t.type())).count())
                )
        );
    }

    private List<AdminReminder> defaultReminders(List<AdminReminder> list) {
        if (!list.isEmpty()) return list;
        return List.of(new AdminReminder("Chưa có nhắc việc mới", "Hệ thống sẽ hiển thị khi có cập nhật từ Admin", OffsetDateTime.now()));
    }

    private boolean isUrgent(String priority) {
        String normalized = priority == null ? "" : priority.trim().toUpperCase(Locale.ROOT);
        return "HIGH".equals(normalized) || "CRITICAL".equals(normalized) || "SOS".equals(normalized);
    }

    private boolean isDoneLike(String status) {
        String normalized = status == null ? "" : status.trim().toUpperCase(Locale.ROOT);
        return "SUBMITTED".equals(normalized) || "APPROVED".equals(normalized) || "CLOSED".equals(normalized);
    }
}

