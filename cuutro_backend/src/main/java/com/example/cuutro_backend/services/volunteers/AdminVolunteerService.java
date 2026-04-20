package com.example.cuutro_backend.services.volunteers;

import java.util.List;

import org.springframework.stereotype.Service;

import com.example.cuutro_backend.dtos.admin.volunteers.VolunteerOptionResponse;
import com.example.cuutro_backend.repositories.AdminVolunteerJdbcRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AdminVolunteerService {

    private final AdminVolunteerJdbcRepository adminVolunteerJdbcRepository;

    public List<VolunteerOptionResponse> listVolunteerOptions() {
        return adminVolunteerJdbcRepository.listActiveVolunteers();
    }
}
