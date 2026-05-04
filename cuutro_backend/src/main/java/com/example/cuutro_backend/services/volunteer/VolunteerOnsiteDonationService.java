package com.example.cuutro_backend.services.volunteer;

import java.util.List;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.example.cuutro_backend.dtos.volunteer.VolunteerOnsiteDonationDtos;
import com.example.cuutro_backend.repositories.DongGopJdbcRepository;
import com.example.cuutro_backend.repositories.DongGopJdbcRepository.OnsiteItemLineInput;
import com.example.cuutro_backend.security.CurrentUserProvider;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class VolunteerOnsiteDonationService {
    private final CurrentUserProvider currentUserProvider;
    private final VolunteerAssignedCampaignService volunteerAssignedCampaignService;
    private final DongGopJdbcRepository dongGopJdbcRepository;

    public UUID createOnsiteDonation(VolunteerOnsiteDonationDtos.CreateOnsiteDonationRequest req) {
        currentUserProvider.requireVolunteer();
        if (req == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Thiếu dữ liệu.");
        }
        if (req.campaignId() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Thiếu campaignId.");
        }
        boolean inScope = volunteerAssignedCampaignService.getAssignedCampaigns()
                .stream()
                .anyMatch(c -> c != null && req.campaignId().equals(c.campaignId()));
        if (!inScope) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Bạn không có quyền thao tác chiến dịch này.");
        }
        String donorDisplay = normalizeDisplay(req.anonymous(), req.donorName(), req.donorPhone());
        List<OnsiteItemLineInput> lines = req.items().stream()
                .map(i -> new OnsiteItemLineInput(
                        i.needId(),
                        i.kind(),
                        i.qty(),
                        i.unit(),
                        i.note()
                ))
                .toList();
        return dongGopJdbcRepository.insertOnsiteDonation(
                req.campaignId(),
                req.anonymous(),
                donorDisplay,
                normalizeMessage(req.message()),
                lines
        );
    }

    private String normalizeMessage(String s) {
        if (s == null) return null;
        String v = s.trim();
        return v.isEmpty() ? null : v;
    }

    private String normalizeDisplay(boolean anonymous, String donorName, String donorPhone) {
        if (anonymous) return null;
        String name = donorName == null ? "" : donorName.trim();
        String phone = donorPhone == null ? "" : donorPhone.trim();
        if (name.isBlank()) {
            // donorPhone is required by DTO validation, but keep it safe here.
            return phone.isBlank() ? null : phone;
        }
        if (phone.isBlank()) return name;
        return name + " · " + phone;
    }
}

