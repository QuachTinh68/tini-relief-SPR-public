package com.example.cuutro_backend.apis.volunteers;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.cuutro_backend.dtos.admin.volunteers.VolunteerOptionResponse;
import com.example.cuutro_backend.services.volunteers.AdminVolunteerService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/admin/volunteers")
@RequiredArgsConstructor
public class AdminVolunteerController {

    private final AdminVolunteerService adminVolunteerService;

    @GetMapping
    public List<VolunteerOptionResponse> list() {
        return adminVolunteerService.listVolunteerOptions();
    }
}
