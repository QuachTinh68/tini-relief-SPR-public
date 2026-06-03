package com.example.cuutro_backend.services.yeucau;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.example.cuutro_backend.dtos.admin.requests.AdminReliefRequestDtos;
import com.example.cuutro_backend.repositories.AdminYeuCauJdbcRepository;
import com.example.cuutro_backend.security.CurrentUserProvider;
import com.fasterxml.jackson.databind.ObjectMapper;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AdminYeuCauService {
    private static final BigDecimal MAX_NEED_QTY = new BigDecimal("999999999999999.999");
    private static final BigDecimal MAX_NEED_AMOUNT = new BigDecimal("9999999999999999.99");

    private static final Set<String> ALLOWED_STATUS = Set.of(
            "DRAFT",
            "SUBMITTED",
            "NEED_MORE_INFO",
            "TRIAGE_PENDING",
            "FIELD_VERIFYING",
            "FIELD_VERIFIED_SUBMITTED",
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
    private static final Set<String> ALLOWED_PRIORITY = Set.of("LOW", "MEDIUM", "HIGH", "CRITICAL");
    private static final Set<String> ALLOWED_ASSIGN_STATUS = Set.of(
            "ASSIGNED", "ACCEPTED", "FIELD_VERIFYING", "SUBMITTED", "NEED_MORE_INFO", "ADMIN_VERIFIED", "ADMIN_REJECTED", "CANCELLED"
    );

    private final AdminYeuCauJdbcRepository adminYeuCauJdbcRepository;
    private final CurrentUserProvider currentUserProvider;
    private final ObjectMapper objectMapper;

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
        String currentStatus = adminYeuCauJdbcRepository.findStatusCodeById(requestId);
        if (currentStatus == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy yêu cầu để cập nhật");
        }
        if (LOCKED_EDIT_STATUS.contains(currentStatus.toUpperCase(Locale.ROOT))) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Yêu cầu đã kết luận/đóng, không thể chỉnh sửa dữ liệu gốc");
        }
        AdminReliefRequestDtos.DetailResponse current = getDetail(requestId);
        AdminReliefRequestDtos.UpsertRequest merged = mergeUpsertRequest(current, request);
        validateUpsertRequest(merged, true);
        int updated = adminYeuCauJdbcRepository.updateByAdmin(requestId, merged, currentStatus.toUpperCase(Locale.ROOT));
        if (updated <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Không thể cập nhật yêu cầu ở trạng thái hiện tại");
        }
        AdminReliefRequestDtos.DetailResponse detail = adminYeuCauJdbcRepository.findDetail(requestId);
        if (detail == null) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Không thể tải hồ sơ sau khi cập nhật");
        }
        return detail;
    }

    @Transactional
    public void deleteByAdmin(UUID requestId) {
        if (!adminYeuCauJdbcRepository.existsById(requestId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy yêu cầu để xóa");
        }
        int deleted = adminYeuCauJdbcRepository.deleteRequest(requestId);
        if (deleted <= 0) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Không thể xóa yêu cầu");
        }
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
        String dbStatus = mapActionToStatus(body.actionCode(), AdminYeuCauJdbcRepository.mapVerifyUiToTienTramStatus(verifyUi));
        String dueAt = body.dueAt() == null ? "" : body.dueAt().trim();
        String priority = normalizePriority(body.priority());
        String assignmentNote = body.assignmentNote() == null ? "" : body.assignmentNote().trim();
        String safetyNote = body.safetyNote() == null ? "" : body.safetyNote().trim();
        String requiredEvidenceJson = toJsonArray(body.requiredEvidence());
        UUID adminId = currentUserProvider.requireUserId();
        String assignedAt = java.time.OffsetDateTime.now().toString();

        UUID latestTt = adminYeuCauJdbcRepository.findLatestTienTramId(requestId);
        if (latestTt != null) {
            adminYeuCauJdbcRepository.updateTienTram(
                    latestTt,
                    assignee,
                    authority,
                    note,
                    verifyUi,
                    dbStatus,
                    adminId,
                    assignedAt,
                    dueAt,
                    priority,
                    assignmentNote,
                    safetyNote,
                    requiredEvidenceJson
            );
        } else {
            adminYeuCauJdbcRepository.insertTienTram(
                    requestId,
                    assignee,
                    authority,
                    note,
                    verifyUi,
                    dbStatus,
                    adminId,
                    assignedAt,
                    dueAt,
                    priority,
                    assignmentNote,
                    safetyNote,
                    requiredEvidenceJson
            );
        }
    }

    public List<AdminReliefRequestDtos.CandidateVolunteerResponse> getCandidateVolunteers(UUID requestId) {
        if (!adminYeuCauJdbcRepository.existsById(requestId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy yêu cầu cứu trợ");
        }
        return adminYeuCauJdbcRepository.queryCandidateVolunteers(requestId);
    }

    public void assignVolunteer(UUID requestId, AdminReliefRequestDtos.UpdateVerificationRequest body) {
        if (parseUuidOrNull(body.assignedUserId()) == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Vui lòng chọn tình nguyện viên");
        }
        if (body.dueAt() == null || body.dueAt().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Vui lòng nhập hạn xác minh");
        }
        String priority = normalizePriority(body.priority());
        if (priority.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Mức ưu tiên không hợp lệ");
        }
        AdminReliefRequestDtos.UpdateVerificationRequest req = new AdminReliefRequestDtos.UpdateVerificationRequest(
                body.assignedUserId(),
                body.authorityContact(),
                "IN_FIELD",
                body.verifyNote(),
                body.dueAt(),
                priority,
                body.assignmentNote(),
                body.safetyNote(),
                body.requiredEvidence(),
                "ASSIGN"
        );
        updateVerification(requestId, req);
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

    private String toJsonArray(List<String> values) {
        try {
            List<String> cleaned = values == null ? List.of() : values.stream()
                    .map(v -> v == null ? "" : v.trim())
                    .filter(v -> !v.isBlank())
                    .toList();
            return objectMapper.writeValueAsString(cleaned);
        } catch (Exception ex) {
            return "[]";
        }
    }

    private String normalizePriority(String raw) {
        if (raw == null) return "";
        String code = raw.trim().toUpperCase(Locale.ROOT);
        return ALLOWED_PRIORITY.contains(code) ? code : "";
    }

    private String mapActionToStatus(String actionCode, String fallback) {
        String code = actionCode == null ? "" : actionCode.trim().toUpperCase(Locale.ROOT);
        if (code.isBlank()) return fallback;
        String mapped = switch (code) {
            case "ASSIGN" -> "ASSIGNED";
            case "ACCEPT" -> "ACCEPTED";
            case "FIELD_VERIFYING", "MARK_VERIFYING" -> "FIELD_VERIFYING";
            case "SUBMIT", "MARK_SUBMITTED" -> "SUBMITTED";
            case "NEED_MORE_INFO" -> "NEED_MORE_INFO";
            case "MARK_VERIFIED", "ADMIN_VERIFIED" -> "ADMIN_VERIFIED";
            case "MARK_REJECTED", "ADMIN_REJECTED" -> "ADMIN_REJECTED";
            case "CANCEL" -> "CANCELLED";
            default -> fallback;
        };
        return ALLOWED_ASSIGN_STATUS.contains(mapped) ? mapped : fallback;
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
                if (need.amount().compareTo(BigDecimal.ZERO) <= 0) {
                    throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Giá trị phải lớn hơn 0");
                }
                assertNeedAmountInRange(need.amount());
            } else {
                if (need.qty() == null) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Vui lòng nhập số lượng");
                if (need.qty().compareTo(BigDecimal.ZERO) <= 0) {
                    throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Giá trị phải lớn hơn 0");
                }
                assertNeedQtyInRange(need.qty());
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

    private void assertNeedQtyInRange(BigDecimal qty) {
        if (qty.scale() > 3) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Số lượng chỉ được có tối đa 3 chữ số thập phân"
            );
        }
        if (qty.abs().compareTo(MAX_NEED_QTY) > 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Số lượng vượt quá giới hạn cho phép (tối đa 999.999.999.999.999,999)"
            );
        }
    }

    private void assertNeedAmountInRange(BigDecimal amount) {
        if (amount.scale() > 2) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Số tiền chỉ được có tối đa 2 chữ số thập phân"
            );
        }
        if (amount.abs().compareTo(MAX_NEED_AMOUNT) > 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Số tiền vượt quá giới hạn cho phép (tối đa 9.999.999.999.999.999,99 VNĐ)"
            );
        }
    }

    private AdminReliefRequestDtos.UpsertRequest mergeUpsertRequest(
            AdminReliefRequestDtos.DetailResponse current,
            AdminReliefRequestDtos.UpsertRequest incoming
    ) {
        List<AdminReliefRequestDtos.UpsertNeedRequest> mergedNeeds = incoming == null || incoming.needs() == null
                ? mapNeeds(current.needs())
                : incoming.needs();
        AdminReliefRequestDtos.UpsertEvidenceRequest mergedEvidence = incoming == null || incoming.evidence() == null
                ? mapEvidence(current.evidence())
                : incoming.evidence();

        return new AdminReliefRequestDtos.UpsertRequest(
                pick(incoming == null ? null : incoming.sourceChannel(), current.sourceChannel()),
                pick(incoming == null ? null : incoming.senderType(), current.senderType()),
                pick(incoming == null ? null : incoming.displayLevel(), current.displayLevel()),
                pick(incoming == null ? null : incoming.contactName(), current.requesterName()),
                pick(incoming == null ? null : incoming.contactPhone(), current.contactPhone()),
                pick(incoming == null ? null : incoming.contactEmail(), current.contactEmail()),
                pick(incoming == null ? null : incoming.contactAddress(), current.contactAddress()),
                pick(incoming == null ? null : incoming.contactNote(), current.contactNote()),
                pick(incoming == null ? null : incoming.title(), current.title()),
                pick(incoming == null ? null : incoming.description(), current.description()),
                pick(incoming == null ? null : incoming.severity(), current.severity()),
                pick(incoming == null ? null : incoming.incidentType(), current.incidentType()),
                pick(incoming == null ? null : incoming.addressText(), current.addressText()),
                incoming == null || incoming.lat() == null ? current.lat() : incoming.lat(),
                incoming == null || incoming.lng() == null ? current.lng() : incoming.lng(),
                incoming == null || incoming.affectedPeople() == null ? current.affectedPeople() : incoming.affectedPeople(),
                incoming == null || incoming.households() == null ? current.households() : incoming.households(),
                incoming == null || incoming.urgent() == null ? current.isSos() : incoming.urgent(),
                incoming == null || incoming.vulnerableGroups() == null ? current.vulnerableGroups() : incoming.vulnerableGroups(),
                pick(incoming == null ? null : incoming.locationNote(), current.locationNote()),
                pick(incoming == null ? null : incoming.deadline(), current.deadline()),
                pick(incoming == null ? null : incoming.initialStatus(), current.status()),
                mergedEvidence,
                mergedNeeds,
                pick(incoming == null ? null : incoming.editReasonType(), "STANDARDIZE"),
                pick(incoming == null ? null : incoming.editReasonNote(), "Cập nhật bởi admin"),
                pick(incoming == null ? null : incoming.editedBy(), "admin")
        );
    }

    private static String pick(String incoming, String fallback) {
        return incoming == null ? (fallback == null ? "" : fallback) : incoming;
    }

    private static List<AdminReliefRequestDtos.UpsertNeedRequest> mapNeeds(
            List<AdminReliefRequestDtos.NeedItemResponse> needs
    ) {
        if (needs == null || needs.isEmpty()) return List.of();
        List<AdminReliefRequestDtos.UpsertNeedRequest> out = new ArrayList<>();
        for (AdminReliefRequestDtos.NeedItemResponse need : needs) {
            out.add(new AdminReliefRequestDtos.UpsertNeedRequest(
                    need.kind(),
                    need.name(),
                    need.unit(),
                    need.qty(),
                    need.amount(),
                    need.note()
            ));
        }
        return out;
    }

    private static AdminReliefRequestDtos.UpsertEvidenceRequest mapEvidence(
            List<AdminReliefRequestDtos.EvidenceItemResponse> evidence
    ) {
        List<String> imageNames = new ArrayList<>();
        List<String> docNames = new ArrayList<>();
        if (evidence != null) {
            for (AdminReliefRequestDtos.EvidenceItemResponse file : evidence) {
                String name = file.fileName() == null || file.fileName().isBlank() ? file.fileUrl() : file.fileName();
                String mime = file.mimeType() == null ? "" : file.mimeType();
                if (mime.startsWith("image")) {
                    imageNames.add(name == null ? "" : name);
                } else {
                    docNames.add(name == null ? "" : name);
                }
            }
        }
        return new AdminReliefRequestDtos.UpsertEvidenceRequest(imageNames, docNames, "");
    }
}
