package com.example.cuutro_backend.services.yeucau;

import java.util.List;
import java.util.Locale;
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
    private static final Set<String> ALLOWED_SOURCE = Set.of("HOTLINE", "WALK_IN", "AUTHORITY", "VOLUNTEER", "MANUAL");
    private static final Set<String> ALLOWED_SENDER = Set.of("INDIVIDUAL", "ORGANIZATION", "AUTHORITY", "VOLUNTEER");
    private static final Set<String> ALLOWED_DISPLAY = Set.of("PUBLIC", "LIMITED", "PRIVATE");
    private static final Set<String> ALLOWED_CREATE_STATUS = Set.of("DRAFT", "SUBMITTED", "TRIAGE_PENDING");
    private static final Set<String> LOCKED_EDIT_STATUS = Set.of("VERIFIED", "REJECTED", "CONVERTED_TO_CAMPAIGN", "CLOSED");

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

    public AdminReliefRequestDtos.DetailResponse createByAdmin(AdminReliefRequestDtos.UpsertRequest request) {
        validateUpsertRequest(request, false);
        UUID id = adminYeuCauJdbcRepository.createByAdmin(request);
        AdminReliefRequestDtos.DetailResponse detail = adminYeuCauJdbcRepository.findDetail(id);
        if (detail == null) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Không thể tải hồ sơ sau khi tạo");
        }
        return detail;
    }

    public AdminReliefRequestDtos.DetailResponse updateByAdmin(UUID requestId, AdminReliefRequestDtos.UpsertRequest request) {
        validateUpsertRequest(request, true);
        String currentStatus = adminYeuCauJdbcRepository.findStatusCodeById(requestId);
        if (currentStatus == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy yêu cầu để cập nhật");
        }
        if (LOCKED_EDIT_STATUS.contains(currentStatus.toUpperCase(Locale.ROOT))) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Yêu cầu đã kết luận/đóng, không thể chỉnh sửa dữ liệu gốc");
        }
        int updated = adminYeuCauJdbcRepository.updateByAdmin(requestId, request, currentStatus.toUpperCase(Locale.ROOT));
        if (updated <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Không thể cập nhật yêu cầu ở trạng thái hiện tại");
        }
        AdminReliefRequestDtos.DetailResponse detail = adminYeuCauJdbcRepository.findDetail(requestId);
        if (detail == null) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Không thể tải hồ sơ sau khi cập nhật");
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

    private void validateUpsertRequest(AdminReliefRequestDtos.UpsertRequest request, boolean isEdit) {
        if (request == null) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Dữ liệu không hợp lệ");
        requireNotBlank(request.contactName(), "Vui lòng nhập người liên hệ");
        requireNotBlank(request.contactPhone(), "Vui lòng nhập số điện thoại");
        if (!String.valueOf(request.contactPhone()).trim().matches("^(03|05|07|08|09)\\d{8}$")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Số điện thoại không đúng định dạng");
        }
        requireNotBlank(request.title(), "Vui lòng nhập tiêu đề yêu cầu");
        requireNotBlank(request.incidentType(), "Vui lòng chọn loại tình huống");
        requireNotBlank(request.severity(), "Vui lòng chọn mức độ khẩn");
        requireNotBlank(request.description(), "Mô tả chưa đủ rõ để tiếp nhận");
        if (String.valueOf(request.description()).trim().length() < 10) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Mô tả chưa đủ rõ để tiếp nhận");
        }
        requireNotBlank(request.addressText(), "Vui lòng nhập địa chỉ hoặc vị trí");
        if (request.lat() == null || request.lng() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Vui lòng nhập đủ cả latitude và longitude");
        }
        if (request.lat().doubleValue() < -90 || request.lat().doubleValue() > 90) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Latitude không hợp lệ");
        }
        if (request.lng().doubleValue() < -180 || request.lng().doubleValue() > 180) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Longitude không hợp lệ");
        }
        if (request.affectedPeople() != null && request.affectedPeople() < 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Số người bị ảnh hưởng không hợp lệ");
        }
        if (request.households() != null && request.households() < 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Số hộ bị ảnh hưởng không hợp lệ");
        }
        if (request.needs() == null || request.needs().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cần ít nhất 1 nhu cầu sơ bộ");
        }
        for (AdminReliefRequestDtos.UpsertNeedRequest need : request.needs()) {
            requireNotBlank(need.kind(), "Vui lòng chọn loại nhu cầu");
            requireNotBlank(need.name(), "Vui lòng nhập tên nhu cầu");
            String kind = need.kind().trim().toUpperCase(Locale.ROOT);
            if ("CASH".equals(kind)) {
                if (need.amount() == null) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Vui lòng nhập số tiền");
                if (need.amount().doubleValue() <= 0) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Giá trị phải lớn hơn 0");
            } else {
                if (need.qty() == null) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Vui lòng nhập số lượng");
                if (need.qty().doubleValue() <= 0) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Giá trị phải lớn hơn 0");
                requireNotBlank(need.unit(), "Vui lòng nhập đơn vị");
            }
        }

        String source = normalizeCode(request.sourceChannel(), "MANUAL");
        if (!ALLOWED_SOURCE.contains(source)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Kênh tiếp nhận không hợp lệ");
        }
        String sender = normalizeCode(request.senderType(), "INDIVIDUAL");
        if (!ALLOWED_SENDER.contains(sender)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Loại người gửi không hợp lệ");
        }
        String display = normalizeCode(request.displayLevel(), "PUBLIC");
        if (!ALLOWED_DISPLAY.contains(display)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Mức công khai không hợp lệ");
        }
        if (isEdit) {
            requireNotBlank(request.editReasonType(), "Vui lòng nhập lý do chỉnh sửa");
            requireNotBlank(request.editReasonNote(), "Vui lòng nhập lý do chỉnh sửa");
        } else {
            String status = normalizeCode(request.initialStatus(), "DRAFT");
            if (!ALLOWED_CREATE_STATUS.contains(status)) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Trạng thái khởi tạo không hợp lệ");
            }
        }
    }

    private String normalizeCode(String value, String fallback) {
        String normalized = value == null ? "" : value.trim().toUpperCase(Locale.ROOT);
        return normalized.isBlank() ? fallback : normalized;
    }

    private void requireNotBlank(String value, String message) {
        if (value == null || value.trim().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, message);
        }
    }
}
