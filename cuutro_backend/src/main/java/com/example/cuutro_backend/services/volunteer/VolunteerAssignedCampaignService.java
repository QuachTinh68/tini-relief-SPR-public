package com.example.cuutro_backend.services.volunteer;

import java.util.List;

import org.springframework.stereotype.Service;

import com.example.cuutro_backend.dtos.volunteer.VolunteerAssignedCampaignDtos;
import com.example.cuutro_backend.repositories.volunteer.VolunteerAssignedCampaignJdbcRepository;
import com.example.cuutro_backend.security.CurrentUserProvider;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.UUID;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class VolunteerAssignedCampaignService {
    private final VolunteerAssignedCampaignJdbcRepository repository;
    private final CurrentUserProvider currentUserProvider;

    public List<VolunteerAssignedCampaignDtos.CampaignOption> getAssignedCampaigns() {
        return repository.findAssignedCampaigns(currentUserProvider.requireUserId());
    }

    public void closeCampaign(UUID campaignId) {
        currentUserProvider.requireVolunteer();
        if (campaignId == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Thiếu campaignId.");
        }
        int updated = repository.closeAssignedCampaign(currentUserProvider.requireUserId(), campaignId);
        if (updated > 0) return;
        throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Không thể kết thúc chiến dịch (không thuộc phạm vi hoặc trạng thái không hợp lệ).");
    }
}

