package com.example.cuutro_backend.apis.stagingpoints;

import java.util.List;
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

import com.example.cuutro_backend.dtos.admin.stagingpoints.AdminStagingPointDtos;
import com.example.cuutro_backend.services.stagingpoints.AdminStagingPointService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/admin/staging-points")
@RequiredArgsConstructor
public class AdminStagingPointController {
    private final AdminStagingPointService service;

    @GetMapping("/lookup/campaigns")
    public List<AdminStagingPointDtos.CampaignOption> listCampaignOptions() {
        return service.listCampaignOptions();
    }

    @GetMapping
    public AdminStagingPointDtos.ListResponse getList(
            @RequestParam(name = "campaignId", required = false) UUID campaignId,
            @RequestParam(name = "unassigned", defaultValue = "false") boolean unassigned,
            @RequestParam(name = "q", defaultValue = "") String q,
            @RequestParam(name = "page", defaultValue = "0") int page,
            @RequestParam(name = "size", defaultValue = "8") int size
    ) {
        return service.getList(campaignId, unassigned, q, page, size);
    }

    @GetMapping("/{pointId}")
    public AdminStagingPointDtos.DetailResponse getDetail(@PathVariable UUID pointId) {
        return service.getDetail(pointId);
    }

    @PostMapping
    public AdminStagingPointDtos.DetailResponse create(@RequestBody AdminStagingPointDtos.UpsertRequest request) {
        return service.create(request);
    }

    @PatchMapping("/{pointId}")
    public AdminStagingPointDtos.DetailResponse update(
            @PathVariable UUID pointId,
            @RequestBody AdminStagingPointDtos.UpsertRequest request
    ) {
        return service.update(pointId, request);
    }

    @DeleteMapping("/{pointId}")
    public void delete(@PathVariable UUID pointId) {
        service.delete(pointId);
    }
}
