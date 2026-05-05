package com.example.cuutro_backend.apis.reports;

import java.util.UUID;

import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.example.cuutro_backend.dtos.admin.reports.AdminCampaignReportDtos;
import com.example.cuutro_backend.services.reports.AdminCampaignReportService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/admin/campaign-reports")
@RequiredArgsConstructor
public class AdminCampaignReportController {
    private final AdminCampaignReportService adminCampaignReportService;

    @GetMapping
    public AdminCampaignReportDtos.ListResponse list(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @RequestParam(name = "status", required = false) String status,
            @RequestParam(name = "visibility", required = false) String visibility,
            @RequestParam(name = "sourceRole", required = false) String sourceRole,
            @RequestParam(name = "type", required = false) String reportType,
            @RequestParam(name = "q", required = false) String q,
            @RequestParam(name = "page", defaultValue = "0") int page,
            @RequestParam(name = "size", defaultValue = "20") int size
    ) {
        return adminCampaignReportService.list(authorization, status, visibility, sourceRole, reportType, q, page, size);
    }

    @GetMapping("/{id}")
    public AdminCampaignReportDtos.ReportDetail detail(
            @PathVariable UUID id,
            @RequestHeader(value = "Authorization", required = false) String authorization
    ) {
        return adminCampaignReportService.detail(authorization, id);
    }

    @PostMapping(value = "/{id}/upload-version", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public void uploadVersion(
            @PathVariable UUID id,
            @RequestPart("file") MultipartFile file,
            @RequestPart(name = "note", required = false) String note,
            @RequestHeader(value = "Authorization", required = false) String authorization
    ) {
        adminCampaignReportService.uploadVersion(authorization, id, file, note);
    }

    @PatchMapping("/{id}/approve")
    public void approve(
            @PathVariable UUID id,
            @RequestBody(required = false) AdminCampaignReportDtos.DecisionRequest body,
            @RequestHeader(value = "Authorization", required = false) String authorization
    ) {
        adminCampaignReportService.approve(authorization, id, body);
    }

    @PatchMapping("/{id}/need-more-info")
    public void needMoreInfo(
            @PathVariable UUID id,
            @RequestBody(required = false) AdminCampaignReportDtos.DecisionRequest body,
            @RequestHeader(value = "Authorization", required = false) String authorization
    ) {
        adminCampaignReportService.needMoreInfo(authorization, id, body);
    }

    @PatchMapping("/{id}/reject")
    public void reject(
            @PathVariable UUID id,
            @RequestBody(required = false) AdminCampaignReportDtos.DecisionRequest body,
            @RequestHeader(value = "Authorization", required = false) String authorization
    ) {
        adminCampaignReportService.reject(authorization, id, body);
    }

    @PatchMapping("/{id}/publish")
    public void publish(
            @PathVariable UUID id,
            @RequestBody AdminCampaignReportDtos.PublishRequest body,
            @RequestHeader(value = "Authorization", required = false) String authorization
    ) {
        adminCampaignReportService.publish(authorization, id, body);
    }

    @PatchMapping("/{id}/unpublish")
    public void unpublish(
            @PathVariable UUID id,
            @RequestBody AdminCampaignReportDtos.UnpublishRequest body,
            @RequestHeader(value = "Authorization", required = false) String authorization
    ) {
        adminCampaignReportService.unpublish(authorization, id, body);
    }

    @PatchMapping("/{id}/public-safe")
    public void setPublicSafe(
            @PathVariable UUID id,
            @RequestBody AdminCampaignReportDtos.PublicSafePatchRequest body,
            @RequestHeader(value = "Authorization", required = false) String authorization
    ) {
        adminCampaignReportService.setPublicSafe(authorization, id, body);
    }

    @DeleteMapping("/{id}")
    public void delete(
            @PathVariable UUID id,
            @RequestHeader(value = "Authorization", required = false) String authorization
    ) {
        adminCampaignReportService.delete(authorization, id);
    }
}

