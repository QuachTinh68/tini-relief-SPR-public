package com.example.cuutro_backend.services.baocao;

import java.util.List;

import org.springframework.stereotype.Service;

import com.example.cuutro_backend.dtos.admin.dashboard.AdminDashboardOverviewResponse;
import com.example.cuutro_backend.dtos.admin.map.AdminMapItemResponse;
import com.example.cuutro_backend.repositories.AdminDashboardJdbcRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AdminDashboardService {
    private final AdminDashboardJdbcRepository adminDashboardJdbcRepository;

    public AdminDashboardOverviewResponse getOverview(String granularity) {
        return adminDashboardJdbcRepository.findOverview(granularity);
    }

    public List<AdminMapItemResponse> getMapItems(List<String> types, int limit) {
        List<AdminMapItemResponse> rows = adminDashboardJdbcRepository.findMapItems(types, limit);
        // Defensive filter for exceptional records from DB: drop rows with invalid coordinates.
        return rows.stream()
                .filter(r -> r.lat() != null && r.lng() != null)
                .filter(r -> r.lat() >= -90 && r.lat() <= 90 && r.lng() >= -180 && r.lng() <= 180)
                .toList();
    }
}

