package com.example.cuutro_backend.apis.reports;

import java.util.UUID;

import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.cuutro_backend.dtos.admin.reports.AdminCampaignReportDtos;
import com.example.cuutro_backend.services.reports.AdminCampaignReportService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/admin/campaigns")
@RequiredArgsConstructor
public class AdminCampaignReportCreateFromCampaignController {
    private final AdminCampaignReportService adminCampaignReportService;

    @PostMapping("/{campaignId}/campaign-reports")
    public AdminCampaignReportDtos.CreateResponse createFromSnapshot(
            @PathVariable UUID campaignId,
            @RequestBody AdminCampaignReportDtos.CreateFromCampaignRequest body,
            @RequestHeader(value = "Authorization", required = false) String authorization
    ) {
        return adminCampaignReportService.createFromCloseoutSnapshot(authorization, campaignId, body);
    }
}

