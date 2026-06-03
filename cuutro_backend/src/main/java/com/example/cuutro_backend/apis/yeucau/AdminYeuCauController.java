package com.example.cuutro_backend.apis.yeucau;

import java.util.Map;
import java.util.UUID;

import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.cuutro_backend.dtos.admin.requests.AdminReliefRequestDtos;
import com.example.cuutro_backend.services.yeucau.AdminYeuCauService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/admin/requests")
@RequiredArgsConstructor
public class AdminYeuCauController {
    private final AdminYeuCauService adminYeuCauService;

    @GetMapping
    public AdminReliefRequestDtos.ListResponse getList(
            @RequestParam(name = "status", defaultValue = "ALL") String status,
            @RequestParam(name = "severity", defaultValue = "ALL") String severity,
            @RequestParam(name = "q", defaultValue = "") String q,
            @RequestParam(name = "page", defaultValue = "0") int page,
            @RequestParam(name = "size", defaultValue = "8") int size
    ) {
        return adminYeuCauService.getList(status, severity, q, page, size);
    }

    @GetMapping("/{requestId}")
    public AdminReliefRequestDtos.DetailResponse getDetail(@PathVariable UUID requestId) {
        return adminYeuCauService.getDetail(requestId);
    }

    @PostMapping
    public AdminReliefRequestDtos.DetailResponse create(@RequestBody AdminReliefRequestDtos.UpsertRequest request) {
        return adminYeuCauService.createByAdmin(request);
    }

    @PatchMapping("/{requestId}")
    public AdminReliefRequestDtos.DetailResponse update(
            @PathVariable UUID requestId,
            @RequestBody AdminReliefRequestDtos.UpsertRequest request
    ) {
        return adminYeuCauService.updateByAdmin(requestId, request);
    }

    @PatchMapping("/{requestId}/status")
    public Map<String, Object> updateStatus(
            @PathVariable UUID requestId,
            @RequestBody AdminReliefRequestDtos.UpdateStatusRequest request
    ) {
        int updated = adminYeuCauService.updateStatus(requestId, request.statusCode(), request.reason());
        return Map.of("updated", updated);
    }

    @DeleteMapping("/{requestId}")
    public Map<String, Object> delete(@PathVariable UUID requestId) {
        adminYeuCauService.deleteByAdmin(requestId);
        return Map.of("deleted", true);
    }

    @PatchMapping("/{requestId}/verification")
    public Map<String, Object> updateVerification(
            @PathVariable UUID requestId,
            @RequestBody AdminReliefRequestDtos.UpdateVerificationRequest request
    ) {
        adminYeuCauService.updateVerification(requestId, request);
        return Map.of("updated", true);
    }

    @GetMapping("/{requestId}/candidate-volunteers")
    public java.util.List<AdminReliefRequestDtos.CandidateVolunteerResponse> candidateVolunteers(
            @PathVariable UUID requestId
    ) {
        return adminYeuCauService.getCandidateVolunteers(requestId);
    }

    @PostMapping("/{requestId}/assign")
    public Map<String, Object> assignVolunteer(
            @PathVariable UUID requestId,
            @RequestBody AdminReliefRequestDtos.UpdateVerificationRequest request
    ) {
        adminYeuCauService.assignVolunteer(requestId, request);
        return Map.of("updated", true);
    }
}
