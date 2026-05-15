package com.example.cuutro_backend.apis.volunteer;

import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.multipart.MultipartFile;

import com.example.cuutro_backend.dtos.admin.campaigns.AdminCampaignCloseoutDtos;
import com.example.cuutro_backend.dtos.admin.campaigns.AdminCampaignCloseoutReportDtos;
import com.example.cuutro_backend.dtos.admin.campaigns.AdminCampaignEvidenceDtos;
import com.example.cuutro_backend.dtos.admin.requests.AdminReliefRequestDtos;
import com.example.cuutro_backend.dtos.auth.AuthResponse;
import com.example.cuutro_backend.dtos.admin.donations.AdminDonationDtos;
import com.example.cuutro_backend.security.CurrentUserProvider;
import com.example.cuutro_backend.dtos.volunteer.VolunteerProfileResponse;
import com.example.cuutro_backend.dtos.volunteer.VolunteerProfileUpdateRequest;
import com.example.cuutro_backend.dtos.volunteer.VolunteerProfileViewResponse;
import com.example.cuutro_backend.dtos.volunteer.VolunteerRegistrationRequest;
import com.example.cuutro_backend.dtos.volunteer.VolunteerAssignedCampaignDtos;
import com.example.cuutro_backend.dtos.volunteer.VolunteerCloseoutCampaignDtos;
import com.example.cuutro_backend.dtos.volunteer.VolunteerMissionMapDtos;
import com.example.cuutro_backend.dtos.volunteer.verification.VolunteerVerificationDtos;
import com.example.cuutro_backend.dtos.volunteer.dashboard.VolunteerDashboardDtos.NotificationItem;
import com.example.cuutro_backend.dtos.volunteer.dashboard.VolunteerDashboardDtos.TaskActionResponse;
import com.example.cuutro_backend.dtos.volunteer.dashboard.VolunteerDashboardDtos.VolunteerDashboardResponse;
import com.example.cuutro_backend.dtos.volunteer.dashboard.VolunteerDashboardDtos.VolunteerTaskDto;
import com.example.cuutro_backend.dtos.volunteer.schedule.VolunteerScheduleDtos.ScheduleEventResponse;
import com.example.cuutro_backend.services.volunteer.VolunteerDashboardService;
import com.example.cuutro_backend.services.volunteer.VolunteerAssignedCampaignService;
import com.example.cuutro_backend.services.volunteer.VolunteerRegistrationService;
import com.example.cuutro_backend.services.volunteer.VolunteerProfileViewService;
import com.example.cuutro_backend.services.volunteer.VolunteerMissionMapService;
import com.example.cuutro_backend.services.volunteer.VolunteerScheduleService;
import com.example.cuutro_backend.services.volunteer.VolunteerVerificationService;
import com.example.cuutro_backend.services.volunteer.VolunteerCampaignReportSubmissionService;
import com.example.cuutro_backend.services.volunteer.VolunteerRegistrationService.VolunteerMultipartFiles;
import com.example.cuutro_backend.services.donggop.DongGopAdminService;
import com.example.cuutro_backend.services.chiendich.AdminCampaignCloseoutService;
import com.example.cuutro_backend.services.chiendich.AdminCampaignCloseoutReportService;
import com.example.cuutro_backend.services.chiendich.AdminCampaignEvidenceService;
import com.example.cuutro_backend.repositories.volunteer.VolunteerCampaignCloseoutJdbcRepository;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/volunteer")
@RequiredArgsConstructor
public class VolunteerController {

    private final VolunteerRegistrationService volunteerRegistrationService;
    private final VolunteerProfileViewService volunteerProfileViewService;
    private final VolunteerDashboardService volunteerDashboardService;
    private final VolunteerAssignedCampaignService volunteerAssignedCampaignService;
    private final VolunteerVerificationService volunteerVerificationService;
    private final VolunteerMissionMapService volunteerMissionMapService;
    private final VolunteerScheduleService volunteerScheduleService;
    private final DongGopAdminService dongGopAdminService;
    private final CurrentUserProvider currentUserProvider;
    private final VolunteerCampaignReportSubmissionService volunteerCampaignReportSubmissionService;
    private final VolunteerCampaignCloseoutJdbcRepository volunteerCampaignCloseoutJdbcRepository;
    private final AdminCampaignCloseoutService adminCampaignCloseoutService;
    private final AdminCampaignCloseoutReportService adminCampaignCloseoutReportService;
    private final AdminCampaignEvidenceService adminCampaignEvidenceService;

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

    @GetMapping("/mission-map")
    public VolunteerMissionMapDtos.MissionMapResponse missionMap() {
        return volunteerMissionMapService.getMissionMap();
    }

    /** Unified milestones for volunteer calendar (campaign windows, verify, receipt, report, return). */
    @GetMapping("/schedule/events")
    public List<ScheduleEventResponse> scheduleEvents() {
        currentUserProvider.requireVolunteerOrAdmin();
        return volunteerScheduleService.listEvents(currentUserProvider.requireUserId());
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

    @GetMapping("/campaigns/assigned")
    public List<VolunteerAssignedCampaignDtos.CampaignOption> assignedCampaigns() {
        currentUserProvider.requireVolunteerOrAdmin();
        return volunteerAssignedCampaignService.getAssignedCampaigns();
    }

    @PatchMapping("/campaigns/{campaignId}/close")
    public Map<String, Boolean> closeCampaign(@PathVariable UUID campaignId) {
        volunteerAssignedCampaignService.closeCampaign(campaignId);
        return Map.of("ok", true);
    }

    /** Closed/archived campaigns where this volunteer was assigned closeout reporting rights by admin. */
    @GetMapping("/campaigns/closeout-assigned")
    public List<VolunteerCloseoutCampaignDtos.CloseoutListItem> closeoutAssignedCampaigns() {
        currentUserProvider.requireVolunteer();
        return volunteerCampaignCloseoutJdbcRepository.listVolunteerCloseoutCampaigns(currentUserProvider.requireUserId());
    }

    @GetMapping("/campaigns/{campaignId}/closeout/summary")
    public AdminCampaignCloseoutDtos.CloseoutSummaryResponse volunteerCloseoutSummary(@PathVariable UUID campaignId) {
        currentUserProvider.requireVolunteer();
        UUID uid = currentUserProvider.requireUserId();
        return adminCampaignCloseoutService.getSummaryForVolunteerDelegate(campaignId, uid);
    }

    @GetMapping("/campaigns/{campaignId}/closeout/report-data")
    public AdminCampaignCloseoutReportDtos.ReportDataResponse volunteerCloseoutReportData(@PathVariable UUID campaignId) {
        currentUserProvider.requireVolunteer();
        UUID uid = currentUserProvider.requireUserId();
        return adminCampaignCloseoutReportService.getReportDataForVolunteerDelegate(campaignId, uid);
    }

    @GetMapping("/campaigns/{campaignId}/closeout/evidence")
    public AdminCampaignEvidenceDtos.EvidenceListResponse volunteerCloseoutEvidenceList(@PathVariable UUID campaignId) {
        currentUserProvider.requireVolunteer();
        UUID uid = currentUserProvider.requireUserId();
        return adminCampaignEvidenceService.listForVolunteerDelegate(campaignId, uid);
    }

    @PostMapping(value = "/campaigns/{campaignId}/closeout/evidence", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public AdminCampaignEvidenceDtos.EvidenceListResponse volunteerCloseoutEvidenceUpload(
            @PathVariable UUID campaignId,
            @RequestPart("files") MultipartFile[] files
    ) {
        currentUserProvider.requireVolunteer();
        UUID uid = currentUserProvider.requireUserId();
        return adminCampaignEvidenceService.uploadForVolunteerDelegate(campaignId, files, uid);
    }

    /** Volunteer exports a closeout PDF for admin review/publish. */
    @PostMapping(value = "/campaigns/{campaignId}/campaign-reports", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public com.example.cuutro_backend.dtos.admin.reports.AdminCampaignReportDtos.CreateResponse submitVolunteerCloseoutReport(
            @PathVariable UUID campaignId,
            @RequestPart("file") MultipartFile file,
            @RequestPart("title") String title,
            @RequestPart(name = "summary", required = false) String summary,
            @RequestPart(name = "reportType", required = false) String reportType,
            @RequestPart(name = "note", required = false) String note
    ) {
        currentUserProvider.requireVolunteer();
        UUID uid = currentUserProvider.requireUserId();
        return volunteerCampaignReportSubmissionService.submitVolunteerCloseoutPdf(uid, campaignId, title, summary, reportType, file, note);
    }

    @PatchMapping("/campaigns/{campaignId}/closeout/evidence/{evidenceId}")
    public void volunteerCloseoutEvidencePatch(
            @PathVariable UUID campaignId,
            @PathVariable UUID evidenceId,
            @RequestBody AdminCampaignEvidenceDtos.EvidencePatchRequest body
    ) {
        currentUserProvider.requireVolunteer();
        UUID uid = currentUserProvider.requireUserId();
        adminCampaignEvidenceService.patchForVolunteerDelegate(campaignId, evidenceId, body, uid);
    }

    @DeleteMapping("/campaigns/{campaignId}/closeout/evidence/{evidenceId}")
    public void volunteerCloseoutEvidenceDelete(
            @PathVariable UUID campaignId,
            @PathVariable UUID evidenceId
    ) {
        currentUserProvider.requireVolunteer();
        UUID uid = currentUserProvider.requireUserId();
        adminCampaignEvidenceService.deleteForVolunteerDelegate(campaignId, evidenceId, uid);
    }

    @GetMapping("/verification-requests")
    public VolunteerVerificationDtos.ListResponse verificationList(
            @RequestParam(name = "q", defaultValue = "") String q,
            @RequestParam(name = "page", defaultValue = "0") int page,
            @RequestParam(name = "size", defaultValue = "10") int size
    ) {
        currentUserProvider.requireVolunteerOrAdmin();
        return volunteerVerificationService.getAssigned(q, page, size);
    }

    @GetMapping("/verification-requests/{requestId}")
    public VolunteerVerificationDtos.DetailResponse verificationDetail(
            @org.springframework.web.bind.annotation.PathVariable UUID requestId
    ) {
        currentUserProvider.requireVolunteerOrAdmin();
        return volunteerVerificationService.getDetail(requestId);
    }

    /** Admin-shaped relief request JSON for the same edit form as /admin/requests/:id/edit */
    @GetMapping("/verification-requests/{requestId}/relief-edit")
    public AdminReliefRequestDtos.DetailResponse verificationReliefEditDetail(
            @org.springframework.web.bind.annotation.PathVariable UUID requestId
    ) {
        currentUserProvider.requireVolunteerOrAdmin();
        return volunteerVerificationService.getReliefEditDetail(requestId);
    }

    @PatchMapping("/verification-requests/{requestId}/relief-edit")
    public AdminReliefRequestDtos.DetailResponse verificationReliefEditPatch(
            @org.springframework.web.bind.annotation.PathVariable UUID requestId,
            @RequestBody AdminReliefRequestDtos.UpsertRequest body
    ) {
        currentUserProvider.requireVolunteerOrAdmin();
        return volunteerVerificationService.patchReliefEdit(requestId, body);
    }

    @PatchMapping("/verification-requests/{requestId}/draft")
    public Map<String, Object> saveVerificationDraft(
            @org.springframework.web.bind.annotation.PathVariable UUID requestId,
            @RequestBody VolunteerVerificationDtos.SaveDraftRequest body
    ) {
        currentUserProvider.requireVolunteerOrAdmin();
        volunteerVerificationService.saveDraft(requestId, body);
        return Map.of("updated", true);
    }

    @PostMapping("/verification-requests/{requestId}/submit")
    public Map<String, Object> submitVerificationReport(
            @org.springframework.web.bind.annotation.PathVariable UUID requestId,
            @RequestBody VolunteerVerificationDtos.SubmitReportRequest body
    ) {
        currentUserProvider.requireVolunteerOrAdmin();
        volunteerVerificationService.submit(requestId, body);
        return Map.of("submitted", true);
    }

    @PostMapping("/verification-requests/{requestId}/actions")
    public Map<String, Object> actionVerification(
            @org.springframework.web.bind.annotation.PathVariable UUID requestId,
            @RequestBody VolunteerVerificationDtos.ActionRequest body
    ) {
        currentUserProvider.requireVolunteerOrAdmin();
        volunteerVerificationService.doAction(requestId, body);
        return Map.of("updated", true);
    }

    @PostMapping(value = "/verification-requests/{requestId}/evidence-uploads", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public VolunteerVerificationDtos.UploadEvidenceResponse uploadVerificationEvidence(
            @org.springframework.web.bind.annotation.PathVariable UUID requestId,
            @RequestParam(name = "kind", defaultValue = "doc") String kind,
            @RequestPart("files") List<MultipartFile> files
    ) {
        currentUserProvider.requireVolunteerOrAdmin();
        return volunteerVerificationService.uploadEvidence(requestId, kind, files);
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

    @PatchMapping("/donations/{donationId}/items/{itemId}/line-status")
    public Map<String, Object> updateDonationItemLineStatus(
            @org.springframework.web.bind.annotation.PathVariable UUID donationId,
            @org.springframework.web.bind.annotation.PathVariable UUID itemId,
            @RequestBody AdminDonationDtos.UpdateItemLineStatusRequest request
    ) {
        currentUserProvider.requireVolunteerOrAdmin();
        UUID userId = currentUserProvider.requireUserId();
        String code = request.statusCode() == null ? "" : request.statusCode().trim().toUpperCase();
        int updated = switch (code) {
            case "APPROVED" -> dongGopAdminService.approveDonationItemLineForVolunteer(userId, donationId, itemId);
            case "CONFIRMED" -> dongGopAdminService.confirmDonationItemLineForVolunteer(userId, donationId, itemId);
            default -> throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "statusCode phải là APPROVED hoặc CONFIRMED."
            );
        };
        return Map.of("updated", updated);
    }
}
