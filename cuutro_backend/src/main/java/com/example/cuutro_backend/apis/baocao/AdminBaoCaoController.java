package com.example.cuutro_backend.apis.baocao;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.cuutro_backend.dtos.admin.dashboard.AdminDashboardOverviewResponse;
import com.example.cuutro_backend.dtos.admin.map.AdminMapItemResponse;
import com.example.cuutro_backend.services.baocao.AdminDashboardService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/admin/dashboard")
@RequiredArgsConstructor
public class AdminBaoCaoController {
    private final AdminDashboardService adminDashboardService;

    @GetMapping("/overview")
    public AdminDashboardOverviewResponse getOverview(
            @RequestParam(name = "granularity", defaultValue = "month") String granularity
    ) {
        return adminDashboardService.getOverview(granularity);
    }

    @GetMapping("/map-items")
    public List<AdminMapItemResponse> getMapItems(
            @RequestParam(name = "types", required = false) List<String> types,
            @RequestParam(name = "limit", defaultValue = "300") int limit
    ) {
        return adminDashboardService.getMapItems(types, limit);
    }
}
