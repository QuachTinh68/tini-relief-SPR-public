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
import com.example.cuutro_backend.dtos.chiendich.CampaignCreatedFromRequestResponse;
import com.example.cuutro_backend.dtos.chiendich.CampaignKpiSummaryResponse;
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

    @GetMapping("/kpi")
    public CampaignKpiSummaryResponse getKpiSummary() {
        return chienDichService.getAdminKpiSummary();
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

    @PatchMapping("/{campaignId}")
    public void patchCampaign(
            @PathVariable UUID campaignId,
            @RequestBody AdminCampaignDtos.AdminCampaignPatchRequest body,
            @RequestHeader(value = "Authorization", required = false) String authorization
    ) {
        adminCampaignService.patchCampaign(campaignId, body, authorization);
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
