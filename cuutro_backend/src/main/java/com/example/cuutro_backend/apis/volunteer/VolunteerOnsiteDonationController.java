package com.example.cuutro_backend.apis.volunteer;

import java.util.Map;
import java.util.UUID;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.cuutro_backend.dtos.volunteer.VolunteerOnsiteDonationDtos;
import com.example.cuutro_backend.services.volunteer.VolunteerOnsiteDonationService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/volunteer/onsite-donations")
@RequiredArgsConstructor
public class VolunteerOnsiteDonationController {
    private final VolunteerOnsiteDonationService volunteerOnsiteDonationService;

    @PostMapping
    public Map<String, UUID> create(@Valid @RequestBody VolunteerOnsiteDonationDtos.CreateOnsiteDonationRequest request) {
        UUID id = volunteerOnsiteDonationService.createOnsiteDonation(request);
        return Map.of("donationId", id);
    }
}

