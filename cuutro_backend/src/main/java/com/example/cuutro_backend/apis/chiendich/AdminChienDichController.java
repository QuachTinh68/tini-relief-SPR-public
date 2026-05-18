package com.example.cuutro_backend.apis.chiendich;

import java.util.UUID;

import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.example.cuutro_backend.dtos.admin.campaigns.AdminCampaignDtos;
import com.example.cuutro_backend.dtos.admin.campaigns.AdminCampaignCloseoutDtos;
import com.example.cuutro_backend.dtos.admin.campaigns.AdminCampaignCloseoutReportDtos;
import com.example.cuutro_backend.dtos.admin.campaigns.AdminCampaignEvidenceDtos;
import com.example.cuutro_backend.dtos.chiendich.CampaignCreatedFromRequestResponse;
import com.example.cuutro_backend.dtos.chiendich.CampaignKpiSummaryResponse;
import com.example.cuutro_backend.dtos.chiendich.CampaignPinDtos.CampaignPinRequest;
import com.example.cuutro_backend.dtos.chiendich.CampaignPinDtos.CampaignPinStateResponse;
import com.example.cuutro_backend.dtos.chiendich.CampaignPinDtos.CampaignPinnedIdsResponse;
import com.example.cuutro_backend.services.chiendich.AdminCampaignCloseoutService;
import com.example.cuutro_backend.services.chiendich.AdminCampaignCloseoutReportService;
import com.example.cuutro_backend.services.chiendich.AdminCampaignEvidenceService;
import com.example.cuutro_backend.services.chiendich.AdminCampaignService;
import com.example.cuutro_backend.services.chiendich.ChienDichService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/admin/campaigns")
@CrossOrigin(origins = { "http://localhost:5173", "http://127.0.0.1:5173" })
@RequiredArgsConstructor
public class AdminChienDichController {
    private final ChienDichService chienDichService;
    private final AdminCampaignService adminCampaignService;
    private final AdminCampaignCloseoutService adminCampaignCloseoutService;
    private final AdminCampaignCloseoutReportService adminCampaignCloseoutReportService;
    private final AdminCampaignEvidenceService adminCampaignEvidenceService;

    @GetMapping("/kpi")
    public CampaignKpiSummaryResponse getKpiSummary() {
        return chienDichService.getAdminKpiSummary();
    }

    @GetMapping("/pins")
    public CampaignPinnedIdsResponse listPinnedCampaignIds(
            @RequestHeader(value = "Authorization", required = false) String authorization
    ) {
        return chienDichService.listPinnedCampaignIds(authorization);
    }

    @PatchMapping("/{campaignId}/pin")
    public CampaignPinStateResponse setCampaignPinned(
            @PathVariable UUID campaignId,
            @RequestBody CampaignPinRequest body,
            @RequestHeader(value = "Authorization", required = false) String authorization
    ) {
        boolean pinned = body != null && body.pinned();
        return chienDichService.setCampaignPinned(campaignId, pinned, authorization);
    }

    @PostMapping("/from-request/{requestId}")
    public CampaignCreatedFromRequestResponse createFromReliefRequest(@PathVariable UUID requestId) {
        return chienDichService.createCampaignFromReliefRequest(requestId);
    }

    @GetMapping("/{campaignId}/detail")
    public AdminCampaignDtos.AdminCampaignDetailResponse getManageDetail(
            @PathVariable UUID campaignId,
            @RequestHeader(value = "Authorization", required = false) String authorization
    ) {
        return adminCampaignService.getDetail(campaignId, authorization);
    }

    @GetMapping("/{campaignId}/closeout/summary")
    public AdminCampaignCloseoutDtos.CloseoutSummaryResponse getCloseoutSummary(
            @PathVariable UUID campaignId,
            @RequestHeader(value = "Authorization", required = false) String authorization
    ) {
        return adminCampaignCloseoutService.getSummary(campaignId, authorization);
    }

    @GetMapping("/{campaignId}/closeout/report-data")
    public AdminCampaignCloseoutReportDtos.ReportDataResponse getCloseoutReportData(
            @PathVariable UUID campaignId,
            @RequestHeader(value = "Authorization", required = false) String authorization
    ) {
        return adminCampaignCloseoutReportService.getReportData(campaignId, authorization);
    }

    @GetMapping("/{campaignId}/closeout/evidence")
    public AdminCampaignEvidenceDtos.EvidenceListResponse listCloseoutEvidence(
            @PathVariable UUID campaignId,
            @RequestHeader(value = "Authorization", required = false) String authorization
    ) {
        return adminCampaignEvidenceService.list(campaignId, authorization);
    }

    @PostMapping(value = "/{campaignId}/closeout/evidence", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public AdminCampaignEvidenceDtos.EvidenceListResponse uploadCloseoutEvidence(
            @PathVariable UUID campaignId,
            @RequestPart("files") MultipartFile[] files,
            @RequestHeader(value = "Authorization", required = false) String authorization
    ) {
        return adminCampaignEvidenceService.upload(campaignId, files, authorization);
    }

    @PatchMapping("/{campaignId}/closeout/evidence/{evidenceId}")
    public void patchCloseoutEvidence(
            @PathVariable UUID campaignId,
            @PathVariable UUID evidenceId,
            @RequestBody AdminCampaignEvidenceDtos.EvidencePatchRequest body,
            @RequestHeader(value = "Authorization", required = false) String authorization
    ) {
        adminCampaignEvidenceService.patch(campaignId, evidenceId, body, authorization);
    }

    @DeleteMapping("/{campaignId}/closeout/evidence/{evidenceId}")
    public void deleteCloseoutEvidence(
            @PathVariable UUID campaignId,
            @PathVariable UUID evidenceId,
            @RequestHeader(value = "Authorization", required = false) String authorization
    ) {
        adminCampaignEvidenceService.delete(campaignId, evidenceId, authorization);
    }

    @GetMapping("/lookup/categories")
    public java.util.List<AdminCampaignDtos.CategoryOption> listCategoryOptions(
            @RequestHeader(value = "Authorization", required = false) String authorization
    ) {
        return adminCampaignService.listCategoryOptions(authorization);
    }

    @PatchMapping("/{campaignId}")
    public void patchCampaign(
            @PathVariable UUID campaignId,
            @RequestBody AdminCampaignDtos.AdminCampaignPatchRequest body,
            @RequestHeader(value = "Authorization", required = false) String authorization
    ) {
        adminCampaignService.patchCampaign(campaignId, body, authorization);
    }

    @DeleteMapping("/{campaignId}")
    public void deleteCampaign(
            @PathVariable UUID campaignId,
            @RequestHeader(value = "Authorization", required = false) String authorization
    ) {
        adminCampaignService.deleteCampaign(campaignId, authorization);
    }

    @PostMapping("/{campaignId}/category-primary")
    public void setPrimaryCategory(
            @PathVariable UUID campaignId,
            @RequestBody AdminCampaignDtos.CampaignPrimaryCategorySetRequest body,
            @RequestHeader(value = "Authorization", required = false) String authorization
    ) {
        adminCampaignService.setPrimaryCategory(campaignId, body == null ? null : body.categoryId(), authorization);
    }

    @GetMapping("/{campaignId}/needs")
    public java.util.List<AdminCampaignDtos.CampaignNeedRow> listNeeds(
            @PathVariable UUID campaignId,
            @RequestHeader(value = "Authorization", required = false) String authorization
    ) {
        return adminCampaignService.listNeeds(campaignId, authorization);
    }

    @PostMapping("/{campaignId}/needs")
    public AdminCampaignDtos.CampaignNeedRow createNeed(
            @PathVariable UUID campaignId,
            @RequestBody AdminCampaignDtos.CampaignNeedUpsertRequest body,
            @RequestHeader(value = "Authorization", required = false) String authorization
    ) {
        return adminCampaignService.createNeed(campaignId, body, authorization);
    }

    @PatchMapping("/{campaignId}/needs/{needId}")
    public AdminCampaignDtos.CampaignNeedRow updateNeed(
            @PathVariable UUID campaignId,
            @PathVariable UUID needId,
            @RequestBody AdminCampaignDtos.CampaignNeedUpsertRequest body,
            @RequestHeader(value = "Authorization", required = false) String authorization
    ) {
        return adminCampaignService.updateNeed(campaignId, needId, body, authorization);
    }

    @DeleteMapping("/{campaignId}/needs/{needId}")
    public void deleteNeed(
            @PathVariable UUID campaignId,
            @PathVariable UUID needId,
            @RequestHeader(value = "Authorization", required = false) String authorization
    ) {
        adminCampaignService.deleteNeed(campaignId, needId, authorization);
    }

    @GetMapping("/{campaignId}/request-needs")
    public java.util.List<AdminCampaignDtos.RequestNeedRow> listRequestNeeds(
            @PathVariable UUID campaignId,
            @RequestHeader(value = "Authorization", required = false) String authorization
    ) {
        return adminCampaignService.listRequestNeeds(campaignId, authorization);
    }

    @PostMapping("/{campaignId}/request-needs")
    public AdminCampaignDtos.RequestNeedRow createRequestNeed(
            @PathVariable UUID campaignId,
            @RequestBody AdminCampaignDtos.RequestNeedUpsertRequest body,
            @RequestHeader(value = "Authorization", required = false) String authorization
    ) {
        return adminCampaignService.createRequestNeed(campaignId, body, authorization);
    }

    @PatchMapping("/{campaignId}/request-needs/{requestNeedId}")
    public AdminCampaignDtos.RequestNeedRow updateRequestNeed(
            @PathVariable UUID campaignId,
            @PathVariable UUID requestNeedId,
            @RequestBody AdminCampaignDtos.RequestNeedUpsertRequest body,
            @RequestHeader(value = "Authorization", required = false) String authorization
    ) {
        return adminCampaignService.updateRequestNeed(campaignId, requestNeedId, body, authorization);
    }

    @DeleteMapping("/{campaignId}/request-needs/{requestNeedId}")
    public void deleteRequestNeed(
            @PathVariable UUID campaignId,
            @PathVariable UUID requestNeedId,
            @RequestHeader(value = "Authorization", required = false) String authorization
    ) {
        adminCampaignService.deleteRequestNeed(campaignId, requestNeedId, authorization);
    }

    @PostMapping("/{campaignId}/open")
    public AdminCampaignDtos.CampaignOpenResponse openCampaign(
            @PathVariable UUID campaignId,
            @RequestHeader(value = "Authorization", required = false) String authorization
    ) {
        return adminCampaignService.openCampaign(campaignId, authorization);
    }

    @PostMapping("/{campaignId}/open-notifications/send")
    public AdminCampaignDtos.CampaignOpenNotificationResponse sendOpenNotification(
            @PathVariable UUID campaignId,
            @RequestBody AdminCampaignDtos.CampaignOpenNotificationRequest body,
            @RequestHeader(value = "Authorization", required = false) String authorization
    ) {
        return adminCampaignService.sendOpenNotification(campaignId, body, authorization);
    }

    @PostMapping(value = "/{campaignId}/cover", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public AdminCampaignDtos.CampaignCoverUploadResponse uploadCover(
            @PathVariable UUID campaignId,
            @RequestPart("file") MultipartFile file,
            @RequestHeader(value = "Authorization", required = false) String authorization
    ) {
        return adminCampaignService.uploadCover(campaignId, file, authorization);
    }

    @DeleteMapping("/{campaignId}/cover")
    public void clearCover(
            @PathVariable UUID campaignId,
            @RequestHeader(value = "Authorization", required = false) String authorization
    ) {
        adminCampaignService.clearCover(campaignId, authorization);
    }

    @PostMapping("/{campaignId}/staging-points/link")
    public void linkStagingPoint(
            @PathVariable UUID campaignId,
            @RequestBody AdminCampaignDtos.CampaignStagingPointLinkRequest body,
            @RequestHeader(value = "Authorization", required = false) String authorization
    ) {
        adminCampaignService.linkStagingPoint(
                campaignId,
                body == null ? null : body.stagingPointId(),
                body != null && body.forceReassign(),
                authorization
        );
    }

    @PostMapping("/{campaignId}/staging-points/unlink")
    public void unlinkStagingPoint(
            @PathVariable UUID campaignId,
            @RequestBody AdminCampaignDtos.CampaignStagingPointLinkRequest body,
            @RequestHeader(value = "Authorization", required = false) String authorization
    ) {
        adminCampaignService.unlinkStagingPoint(campaignId, body == null ? null : body.stagingPointId(), authorization);
    }
}
