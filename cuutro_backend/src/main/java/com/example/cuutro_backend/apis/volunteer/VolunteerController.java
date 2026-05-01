package com.example.cuutro_backend.apis.volunteer;

import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.example.cuutro_backend.dtos.auth.AuthResponse;
import com.example.cuutro_backend.dtos.admin.donations.AdminDonationDtos;
import com.example.cuutro_backend.security.CurrentUserProvider;
import com.example.cuutro_backend.dtos.volunteer.VolunteerProfileResponse;
import com.example.cuutro_backend.dtos.volunteer.VolunteerProfileUpdateRequest;
import com.example.cuutro_backend.dtos.volunteer.VolunteerProfileViewResponse;
import com.example.cuutro_backend.dtos.volunteer.VolunteerRegistrationRequest;
import com.example.cuutro_backend.dtos.volunteer.dashboard.VolunteerDashboardDtos.NotificationItem;
import com.example.cuutro_backend.dtos.volunteer.dashboard.VolunteerDashboardDtos.TaskActionResponse;
import com.example.cuutro_backend.dtos.volunteer.dashboard.VolunteerDashboardDtos.VolunteerDashboardResponse;
import com.example.cuutro_backend.dtos.volunteer.dashboard.VolunteerDashboardDtos.VolunteerTaskDto;
import com.example.cuutro_backend.services.volunteer.VolunteerDashboardService;
import com.example.cuutro_backend.services.volunteer.VolunteerRegistrationService;
import com.example.cuutro_backend.services.volunteer.VolunteerProfileViewService;
import com.example.cuutro_backend.services.volunteer.VolunteerRegistrationService.VolunteerMultipartFiles;
import com.example.cuutro_backend.services.donggop.DongGopAdminService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/volunteer")
@RequiredArgsConstructor
public class VolunteerController {

    private final VolunteerRegistrationService volunteerRegistrationService;
    private final VolunteerProfileViewService volunteerProfileViewService;
    private final VolunteerDashboardService volunteerDashboardService;
    private final DongGopAdminService dongGopAdminService;
    private final CurrentUserProvider currentUserProvider;

    @PostMapping(value = "/register", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public AuthResponse register(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @Valid @RequestPart("payload") VolunteerRegistrationRequest payload,
            @RequestParam(value = "cccdFront", required = false) MultipartFile cccdFront,
            @RequestParam(value = "cccdBack", required = false) MultipartFile cccdBack,
            @RequestParam(value = "driverLicense", required = false) MultipartFile driverLicense,
            @RequestParam(value = "certificates", required = false) List<MultipartFile> certificates
    ) {
        VolunteerMultipartFiles files = new VolunteerMultipartFiles(
                cccdFront,
                cccdBack,
                driverLicense,
                certificates == null ? List.of() : certificates
        );
        return volunteerRegistrationService.register(payload, files, authorization);
    }

    @GetMapping("/me")
    public VolunteerProfileResponse me(
            @RequestHeader(value = "Authorization", required = false) String authorization
    ) {
        return volunteerRegistrationService.me(authorization);
    }

    @GetMapping("/me/profile-view")
    public VolunteerProfileViewResponse myProfileView(
            @RequestHeader(value = "Authorization", required = false) String authorization
    ) {
        return volunteerProfileViewService.getMyProfileView(authorization);
    }

    @PatchMapping("/me/profile-view")
    public VolunteerProfileViewResponse updateMyProfileView(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @Valid @RequestBody VolunteerProfileUpdateRequest request
    ) {
        return volunteerProfileViewService.updateMyProfileView(authorization, request);
    }

    @GetMapping("/dashboard")
    public VolunteerDashboardResponse dashboard() {
        return volunteerDashboardService.getDashboard();
    }

    @GetMapping("/tasks")
    public List<VolunteerTaskDto> myTasks(
            @RequestParam(value = "status", required = false) String status,
            @RequestParam(value = "type", required = false) String type
    ) {
        return volunteerDashboardService.getMyTasks(status, type);
    }

    @PostMapping("/tasks/{taskId}/accept")
    public TaskActionResponse acceptTask(@org.springframework.web.bind.annotation.PathVariable String taskId) {
        return volunteerDashboardService.acceptTask(taskId);
    }

    @PostMapping("/tasks/{taskId}/start")
    public TaskActionResponse startTask(@org.springframework.web.bind.annotation.PathVariable String taskId) {
        return volunteerDashboardService.startTask(taskId);
    }

    @PostMapping("/tasks/{taskId}/submit")
    public TaskActionResponse submitTask(@org.springframework.web.bind.annotation.PathVariable String taskId) {
        return volunteerDashboardService.submitTask(taskId);
    }

    @PostMapping("/tasks/{taskId}/report-issue")
    public TaskActionResponse reportIssue(@org.springframework.web.bind.annotation.PathVariable String taskId) {
        return volunteerDashboardService.reportIssue(taskId);
    }

    @GetMapping("/notifications")
    public List<NotificationItem> notifications() {
        return volunteerDashboardService.getNotifications();
    }

    @PostMapping("/notifications/{id}/read")
    public void markNotificationRead(@org.springframework.web.bind.annotation.PathVariable UUID id) {
        volunteerDashboardService.markNotificationRead(id);
    }

    @PostMapping("/notifications/read-all")
    public void markAllNotificationsRead() {
        volunteerDashboardService.readAllNotifications();
    }

    @GetMapping("/donations/process")
    public AdminDonationDtos.ProcessListResponse getDonationProcessList(
            @RequestParam(name = "tab", defaultValue = "pending") String tab,
            @RequestParam(name = "kind", defaultValue = "ALL") String kind,
            @RequestParam(name = "q", defaultValue = "") String q,
            @RequestParam(name = "page", defaultValue = "0") int page,
            @RequestParam(name = "size", defaultValue = "8") int size
    ) {
        currentUserProvider.requireVolunteerOrAdmin();
        return dongGopAdminService.getProcessListForVolunteer(currentUserProvider.requireUserId(), tab, kind, q, page, size);
    }

    @GetMapping("/donations/cash")
    public AdminDonationDtos.CashListResponse getDonationCashList(
            @RequestParam(name = "q", defaultValue = "") String q,
            @RequestParam(name = "dateFrom", defaultValue = "") String dateFrom,
            @RequestParam(name = "dateTo", defaultValue = "") String dateTo,
            @RequestParam(name = "page", defaultValue = "0") int page,
            @RequestParam(name = "size", defaultValue = "8") int size
    ) {
        currentUserProvider.requireVolunteerOrAdmin();
        return dongGopAdminService.getCashListForVolunteer(currentUserProvider.requireUserId(), q, dateFrom, dateTo, page, size);
    }

    @GetMapping("/donations/{donationId}")
    public AdminDonationDtos.DonationDetailResponse getDonationDetail(
            @org.springframework.web.bind.annotation.PathVariable UUID donationId
    ) {
        currentUserProvider.requireVolunteerOrAdmin();
        return dongGopAdminService.getDonationDetailForVolunteer(currentUserProvider.requireUserId(), donationId);
    }

    @PatchMapping("/donations/{donationId}/confirm")
    public Map<String, Object> confirmDonation(
            @org.springframework.web.bind.annotation.PathVariable UUID donationId
    ) {
        currentUserProvider.requireVolunteerOrAdmin();
        int updated = dongGopAdminService.confirmDonationForVolunteer(currentUserProvider.requireUserId(), donationId);
        return Map.of("updated", updated);
    }

    @PatchMapping("/donations/{donationId}/status")
    public Map<String, Object> updateDonationStatus(
            @org.springframework.web.bind.annotation.PathVariable UUID donationId,
            @RequestBody AdminDonationDtos.UpdateDonationStatusRequest request
    ) {
        currentUserProvider.requireVolunteerOrAdmin();
        int updated = dongGopAdminService.updateDonationStatusForVolunteer(currentUserProvider.requireUserId(), donationId, request.statusCode());
        return Map.of("updated", updated);
    }

    @PatchMapping("/donations/{donationId}/items/{itemId}/qty")
    public Map<String, Object> updateDonationItemQty(
            @org.springframework.web.bind.annotation.PathVariable UUID donationId,
            @org.springframework.web.bind.annotation.PathVariable UUID itemId,
            @RequestBody AdminDonationDtos.UpdateItemQtyRequest request
    ) {
        currentUserProvider.requireVolunteerOrAdmin();
        int updated = dongGopAdminService.updateItemPledgedQtyForVolunteer(
                currentUserProvider.requireUserId(),
                donationId,
                itemId,
                request.pledgedQty()
        );
        return Map.of("updated", updated);
    }
}
