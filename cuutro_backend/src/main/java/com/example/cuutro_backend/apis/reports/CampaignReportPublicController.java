package com.example.cuutro_backend.apis.reports;

import java.util.List;
import java.util.UUID;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.cuutro_backend.dtos.admin.reports.AdminCampaignReportDtos;
import com.example.cuutro_backend.services.reports.AdminCampaignReportService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/campaigns")
@RequiredArgsConstructor
public class CampaignReportPublicController {
    private final AdminCampaignReportService adminCampaignReportService;

    @GetMapping("/{campaignId}/reports/public")
    public List<AdminCampaignReportDtos.ReportListItem> listPublic(@PathVariable UUID campaignId) {
        return adminCampaignReportService.listPublic(campaignId);
    }
}

