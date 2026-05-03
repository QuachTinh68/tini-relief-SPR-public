package com.example.cuutro_backend.services.chiendich;

import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.example.cuutro_backend.constants.Roles;
import com.example.cuutro_backend.dtos.admin.campaigns.AdminCampaignCloseoutReportDtos;
import com.example.cuutro_backend.repositories.AdminCampaignCloseoutReportJdbcRepository;
import com.example.cuutro_backend.services.auth.JwtService;
import com.example.cuutro_backend.services.volunteer.VolunteerCampaignCloseoutAuthorizationService;
import com.example.cuutro_backend.utils.SecurityHeaderUtil;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AdminCampaignCloseoutReportService {
    private final AdminCampaignCloseoutReportJdbcRepository reportJdbcRepository;
    private final JwtService jwtService;
    private final VolunteerCampaignCloseoutAuthorizationService volunteerCampaignCloseoutAuthorizationService;

    public AdminCampaignCloseoutReportDtos.ReportDataResponse getReportData(UUID campaignId, String authorizationHeader) {
        requireAdmin(authorizationHeader);
        return buildReportData(campaignId);
    }

    public AdminCampaignCloseoutReportDtos.ReportDataResponse getReportDataForVolunteerDelegate(UUID campaignId, UUID volunteerUserId) {
        volunteerCampaignCloseoutAuthorizationService.assertVolunteerCanManageCloseout(volunteerUserId, campaignId);
        return buildReportData(campaignId);
    }

    public AdminCampaignCloseoutReportDtos.ReportDataResponse getReportDataPublic(UUID campaignId) {
        return buildReportData(campaignId);
    }

    private AdminCampaignCloseoutReportDtos.ReportDataResponse buildReportData(UUID campaignId) {
        var header = reportJdbcRepository.findHeader(campaignId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy chiến dịch"));

        var stats = reportJdbcRepository.loadStats(campaignId);
        var kindDist = reportJdbcRepository.kindDistribution(campaignId);
        var statusDist = reportJdbcRepository.statusDistribution(campaignId);
        var ops = reportJdbcRepository.loadOps(campaignId);
        var cashLedger = reportJdbcRepository.listCashLedger(campaignId, 200);
        var itemLedger = reportJdbcRepository.listItemLedger(campaignId, 200);
        var evidenceInPdf = reportJdbcRepository.listEvidenceInPdf(campaignId, 120);
        boolean reportAvailable = ops != null && ops.evidenceInPdf() != null && ops.evidenceInPdf() > 0;

        return new AdminCampaignCloseoutReportDtos.ReportDataResponse(
                reportAvailable,
                header,
                stats,
                kindDist,
                statusDist,
                ops,
                cashLedger,
                itemLedger,
                evidenceInPdf
        );
    }

    private JwtService.TokenPrincipal requireAdmin(String authorizationHeader) {
        String token = SecurityHeaderUtil.extractBearerToken(authorizationHeader);
        if (token == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Cần đăng nhập quản trị");
        }
        JwtService.TokenPrincipal p;
        try {
            p = jwtService.validateAccessToken(token);
        } catch (Exception ex) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Phiên đăng nhập không hợp lệ");
        }
        if (p.role() == null || !Roles.ADMIN.equalsIgnoreCase(p.role())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Chỉ quản trị viên được thao tác");
        }
        return p;
    }
}

