package com.example.cuutro_backend.services.volunteer;

import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.example.cuutro_backend.repositories.volunteer.VolunteerCampaignCloseoutJdbcRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class VolunteerCampaignCloseoutAuthorizationService {

    private final VolunteerCampaignCloseoutJdbcRepository volunteerCampaignCloseoutJdbcRepository;

    public void assertVolunteerCanManageCloseout(UUID volunteerUserId, UUID campaignId) {
        if (!volunteerCampaignCloseoutJdbcRepository.hasStagingPointVolunteerCloseoutAccess(volunteerUserId, campaignId)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Bạn không phụ trách điểm tập kết của chiến dịch này (số điện thoại không khớp liên kết điểm tập kết)"
            );
        }
    }
}
