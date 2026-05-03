package com.example.cuutro_backend.services.volunteer;

import java.util.List;

import org.springframework.stereotype.Service;

import com.example.cuutro_backend.dtos.volunteer.VolunteerAssignedCampaignDtos;
import com.example.cuutro_backend.repositories.volunteer.VolunteerAssignedCampaignJdbcRepository;
import com.example.cuutro_backend.security.CurrentUserProvider;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class VolunteerAssignedCampaignService {
    private final VolunteerAssignedCampaignJdbcRepository repository;
    private final CurrentUserProvider currentUserProvider;

    public List<VolunteerAssignedCampaignDtos.CampaignOption> getAssignedCampaigns() {
        return repository.findAssignedCampaigns(currentUserProvider.requireUserId());
    }
}

