package com.example.cuutro_backend.services.yeucau;

import java.util.List;
import java.util.Set;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.example.cuutro_backend.dtos.admin.requests.AdminReliefRequestDtos;
import com.example.cuutro_backend.repositories.AdminYeuCauJdbcRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AdminYeuCauService {
    private static final Set<String> ALLOWED_STATUS = Set.of(
            "DRAFT",
            "SUBMITTED",
            "NEED_MORE_INFO",
            "TRIAGE_PENDING",
            "FIELD_VERIFYING",
            "VERIFIED",
            "REJECTED",
            "CONVERTED_TO_CAMPAIGN",
            "CLOSED"
    );

    private static final Set<String> ALLOWED_SEVERITY = Set.of("CRITICAL", "HIGH", "MEDIUM", "LOW");

    private static final Set<String> ALLOWED_VERIFY_UI = Set.of(
            "NOT_STARTED", "IN_FIELD", "WAITING_MORE_INFO", "VERIFIED", "REJECTED"
    );

    private final AdminYeuCauJdbcRepository adminYeuCauJdbcRepository;

    public AdminReliefRequestDtos.ListResponse getList(String status, String severity, String q, int page, int size) {
        int safePage = Math.max(0, page);
        int safeSize = Math.max(1, Math.min(size, 50));
        String normalizedStatus = normalizeStatusFilter(status);
        String normalizedSeverity = normalizeSeverityFilter(severity);
        String normalizedQuery = q == null ? "" : q.trim();

        AdminReliefRequestDtos.StatsResponse stats = adminYeuCauJdbcRepository.queryStats();
        List<AdminReliefRequestDtos.ListItemResponse> rows = adminYeuCauJdbcRepository.queryList(
                normalizedStatus,
                normalizedSeverity,
                normalizedQuery,
                safePage,
                safeSize
        );
        long total = adminYeuCauJdbcRepository.countList(normalizedStatus, normalizedSeverity, normalizedQuery);
        return new AdminReliefRequestDtos.ListResponse(stats, rows, total, safePage, safeSize);
    }

    public AdminReliefRequestDtos.DetailResponse getDetail(UUID requestId) {
        AdminReliefRequestDtos.DetailResponse detail = adminYeuCauJdbcRepository.findDetail(requestId);
        if (detail == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy yêu cầu cứu trợ");
        }
        return detail;
    }

    public int updateStatus(UUID requestId, String statusCode, String reason) {
        String normalized = String.valueOf(statusCode == null ? "" : statusCode).trim().toUpperCase();
        if (!ALLOWED_STATUS.contains(normalized)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Trạng thái không hợp lệ");
        }
        String normalizedReason = reason == null ? "" : reason.trim();
        if ("REJECTED".equals(normalized) && normalizedReason.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Vui lòng nhập lý do từ chối");
        }
        int updated = adminYeuCauJdbcRepository.updateStatus(requestId, normalized, normalizedReason.isBlank() ? null : normalizedReason);
        if (updated <= 0) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy yêu cầu để cập nhật");
        }
        return updated;
    }

    public void updateVerification(UUID requestId, AdminReliefRequestDtos.UpdateVerificationRequest body) {
        if (!adminYeuCauJdbcRepository.existsById(requestId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy yêu cầu cứu trợ");
        }
        String verifyUi = String.valueOf(body.verifyStatus() == null ? "" : body.verifyStatus()).trim().toUpperCase();
        if (!ALLOWED_VERIFY_UI.contains(verifyUi)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Trạng thái xác minh không hợp lệ");
        }
        UUID assignee = parseUuidOrNull(body.assignedUserId());
        String authority = body.authorityContact() == null ? "" : body.authorityContact().trim();
        String note = body.verifyNote() == null ? "" : body.verifyNote().trim();
        String dbStatus = AdminYeuCauJdbcRepository.mapVerifyUiToTienTramStatus(verifyUi);

        UUID latestTt = adminYeuCauJdbcRepository.findLatestTienTramId(requestId);
        if (latestTt != null) {
            adminYeuCauJdbcRepository.updateTienTram(latestTt, assignee, authority, note, verifyUi, dbStatus);
        } else {
            adminYeuCauJdbcRepository.insertTienTram(requestId, assignee, authority, note, verifyUi, dbStatus);
        }
    }

    private static UUID parseUuidOrNull(String raw) {
        if (raw == null || raw.isBlank()) {
            return null;
        }
        try {
            return UUID.fromString(raw.trim());
        } catch (Exception e) {
            return null;
        }
    }

    private String normalizeStatusFilter(String status) {
        String normalized = status == null ? "" : status.trim().toUpperCase();
        if (normalized.isBlank() || "ALL".equals(normalized)) {
            return "";
        }
        return ALLOWED_STATUS.contains(normalized) ? normalized : "";
    }

    private String normalizeSeverityFilter(String severity) {
        String normalized = severity == null ? "" : severity.trim().toUpperCase();
        if (normalized.isBlank() || "ALL".equals(normalized)) {
            return "";
        }
        return ALLOWED_SEVERITY.contains(normalized) ? normalized : "";
    }
}
