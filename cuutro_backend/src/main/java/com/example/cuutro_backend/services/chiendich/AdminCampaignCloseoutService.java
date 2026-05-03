package com.example.cuutro_backend.services.chiendich;

import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.example.cuutro_backend.constants.Roles;
import com.example.cuutro_backend.dtos.admin.campaigns.AdminCampaignCloseoutDtos;
import com.example.cuutro_backend.repositories.AdminCampaignCloseoutJdbcRepository;
import com.example.cuutro_backend.services.auth.JwtService;
import com.example.cuutro_backend.services.volunteer.VolunteerCampaignCloseoutAuthorizationService;
import com.example.cuutro_backend.utils.SecurityHeaderUtil;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AdminCampaignCloseoutService {
    private final AdminCampaignCloseoutJdbcRepository closeoutJdbcRepository;
    private final JwtService jwtService;
    private final VolunteerCampaignCloseoutAuthorizationService volunteerCampaignCloseoutAuthorizationService;

    public AdminCampaignCloseoutDtos.CloseoutSummaryResponse getSummary(UUID campaignId, String authorizationHeader) {
        requireAdmin(authorizationHeader);
        return buildSummary(campaignId);
    }

    public AdminCampaignCloseoutDtos.CloseoutSummaryResponse getSummaryForVolunteerDelegate(UUID campaignId, UUID volunteerUserId) {
        volunteerCampaignCloseoutAuthorizationService.assertVolunteerCanManageCloseout(volunteerUserId, campaignId);
        return buildSummary(campaignId);
    }

    private AdminCampaignCloseoutDtos.CloseoutSummaryResponse buildSummary(UUID campaignId) {
        var header = closeoutJdbcRepository.findHeader(campaignId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy chiến dịch"));

        return new AdminCampaignCloseoutDtos.CloseoutSummaryResponse(
                header,
                closeoutJdbcRepository.loadKpis(campaignId),
                closeoutJdbcRepository.listFinanceByDay(campaignId),
                closeoutJdbcRepository.listNeedsByKind(campaignId)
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

