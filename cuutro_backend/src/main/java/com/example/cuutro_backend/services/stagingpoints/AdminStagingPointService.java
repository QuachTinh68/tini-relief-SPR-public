package com.example.cuutro_backend.services.stagingpoints;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.example.cuutro_backend.dtos.admin.stagingpoints.AdminStagingPointDtos;
import com.example.cuutro_backend.repositories.AdminStagingPointJdbcRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AdminStagingPointService {
    private final AdminStagingPointJdbcRepository repository;

    public List<AdminStagingPointDtos.CampaignOption> listCampaignOptions() {
        return repository.queryCampaignOptions();
    }

    public AdminStagingPointDtos.ListResponse getList(UUID campaignId, boolean unassigned, String q, int page, int size) {
        int safePage = Math.max(0, page);
        int safeSize = Math.max(1, Math.min(size, 50));
        String query = q == null ? "" : q.trim();
        var stats = repository.queryStats();
        var items = repository.queryList(campaignId, unassigned, query, safePage, safeSize);
        long total = repository.countList(campaignId, unassigned, query);
        return new AdminStagingPointDtos.ListResponse(stats, items, total, safePage, safeSize);
    }

    public AdminStagingPointDtos.DetailResponse getDetail(UUID pointId) {
        var detail = repository.findDetail(pointId);
        if (detail == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy điểm tập kết");
        }
        return detail;
    }

    public AdminStagingPointDtos.DetailResponse create(AdminStagingPointDtos.UpsertRequest request) {
        var normalized = normalizeContacts(request);
        validateRequest(normalized, false);
        UUID id = repository.create(normalized);
        return getDetail(id);
    }

    public AdminStagingPointDtos.DetailResponse update(UUID pointId, AdminStagingPointDtos.UpsertRequest request) {
        var normalized = normalizeContacts(request);
        boolean requireVolunteer = repository.hasTiepNhan(pointId);
        validateRequest(normalized, requireVolunteer);
        int updated = repository.update(pointId, normalized);
        if (updated <= 0) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy điểm tập kết để cập nhật");
        }
        return getDetail(pointId);
    }

    public void delete(UUID pointId) {
        try {
            int deleted = repository.delete(pointId);
            if (deleted <= 0) {
                throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy điểm tập kết để xóa");
            }
        } catch (DataIntegrityViolationException ex) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Điểm tập kết đã phát sinh kho/tiếp nhận, không thể xóa"
            );
        }
    }

    private AdminStagingPointDtos.UpsertRequest normalizeContacts(AdminStagingPointDtos.UpsertRequest request) {
        return new AdminStagingPointDtos.UpsertRequest(
                request.campaignId(),
                request.name(),
                request.addressText(),
                request.lat(),
                request.lng(),
                blankToNull(request.contactName()),
                blankToNull(request.contactPhone()),
                request.capacityTons(),
                request.note()
        );
    }

    private static String blankToNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private void validateRequest(AdminStagingPointDtos.UpsertRequest request, boolean requireVolunteer) {
        if (request == null) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Dữ liệu không hợp lệ");
        requireNotBlank(request.name(), "Vui lòng nhập tên điểm tập kết");
        requireNotBlank(request.addressText(), "Vui lòng nhập địa chỉ điểm tập kết");
        if (requireVolunteer) {
            if (request.campaignId() == null) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Điểm đã có tiếp nhận theo chiến dịch — vui lòng gắn chiến dịch trước.");
            }
            requireNotBlank(request.contactName(), "Điểm đã có tiếp nhận theo chiến dịch — vui lòng chọn volunteer.");
            requireNotBlank(request.contactPhone(), "Điểm đã có tiếp nhận theo chiến dịch — vui lòng nhập số điện thoại volunteer.");
            if (!request.contactPhone().trim().matches("^(03|05|07|08|09)\\d{8}$")) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Số điện thoại volunteer không hợp lệ");
            }
        } else if (request.contactPhone() != null && !request.contactPhone().trim().isEmpty()
                && !request.contactPhone().trim().matches("^(03|05|07|08|09)\\d{8}$")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Số điện thoại không hợp lệ");
        }
        requireCoordinate("Latitude", request.lat(), -90, 90);
        requireCoordinate("Longitude", request.lng(), -180, 180);
        if (request.capacityTons() != null && request.capacityTons().compareTo(BigDecimal.ZERO) < 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Sức chứa không hợp lệ");
        }
    }

    private void requireNotBlank(String value, String message) {
        if (value == null || value.trim().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, message);
        }
    }

    private void requireCoordinate(String label, BigDecimal value, double min, double max) {
        if (value == null || value.doubleValue() < min || value.doubleValue() > max) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, label + " không hợp lệ");
        }
    }
}
