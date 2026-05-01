package com.example.cuutro_backend.apis.user;

import java.util.UUID;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.cuutro_backend.dtos.admin.users.AdminUserDtos;
import com.example.cuutro_backend.services.user.AdminUserManagementService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/admin/users")
@RequiredArgsConstructor
public class AdminUserManagementController {
    private final AdminUserManagementService adminUserManagementService;

    @GetMapping
    public AdminUserDtos.ListResponse list(
            @RequestParam(name = "role", defaultValue = "ALL") String role,
            @RequestParam(name = "status", defaultValue = "ALL") String status,
            @RequestParam(name = "verify", defaultValue = "ALL") String verify,
            @RequestParam(name = "q", defaultValue = "") String q,
            @RequestParam(name = "page", defaultValue = "0") int page,
            @RequestParam(name = "size", defaultValue = "8") int size
    ) {
        return adminUserManagementService.list(role, status, verify, q, page, size);
    }

    @GetMapping("/{userId}")
    public AdminUserDtos.DetailResponse detail(@PathVariable UUID userId) {
        return adminUserManagementService.detail(userId);
    }

    @PostMapping
    public AdminUserDtos.DetailResponse create(
            @RequestBody AdminUserDtos.UpsertRequest request,
            @RequestHeader(value = "Authorization", required = false) String authorization
    ) {
        return adminUserManagementService.create(request, authorization);
    }

    @PatchMapping("/{userId}")
    public AdminUserDtos.DetailResponse update(
            @PathVariable UUID userId,
            @RequestBody AdminUserDtos.UpsertRequest request,
            @RequestHeader(value = "Authorization", required = false) String authorization
    ) {
        return adminUserManagementService.update(userId, request, authorization);
    }

    @PatchMapping("/{userId}/status")
    public AdminUserDtos.DetailResponse updateStatus(
            @PathVariable UUID userId,
            @RequestBody AdminUserDtos.UpdateStatusRequest request,
            @RequestHeader(value = "Authorization", required = false) String authorization
    ) {
        return adminUserManagementService.updateStatus(userId, request, authorization);
    }

    @PatchMapping("/{userId}/verification")
    public AdminUserDtos.DetailResponse verifyVolunteer(
            @PathVariable UUID userId,
            @RequestBody AdminUserDtos.VerifyVolunteerRequest request,
            @RequestHeader(value = "Authorization", required = false) String authorization
    ) {
        return adminUserManagementService.verifyVolunteer(userId, request, authorization);
    }
}
