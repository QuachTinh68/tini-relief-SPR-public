package com.example.cuutro_backend.services.volunteer;

import java.util.UUID;

import org.springframework.stereotype.Service;

import com.example.cuutro_backend.dtos.volunteer.VolunteerMissionMapDtos.MissionMapResponse;
import com.example.cuutro_backend.repositories.volunteer.VolunteerMissionMapJdbcRepository;
import com.example.cuutro_backend.security.CurrentUserProvider;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class VolunteerMissionMapService {

    private final CurrentUserProvider currentUserProvider;
    private final VolunteerMissionMapJdbcRepository volunteerMissionMapJdbcRepository;

    public MissionMapResponse getMissionMap() {
        currentUserProvider.requireVolunteerOrAdmin();
        UUID userId = currentUserProvider.requireUserId();
        return new MissionMapResponse(
                volunteerMissionMapJdbcRepository.findCampaignPins(userId),
                volunteerMissionMapJdbcRepository.findRequestPins(userId));
    }
}
