package com.example.cuutro_backend.services.volunteer;

import java.sql.Timestamp;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import com.example.cuutro_backend.dtos.admin.requests.AdminReliefRequestDtos;
import com.example.cuutro_backend.dtos.volunteer.verification.VolunteerVerificationDtos;
import com.example.cuutro_backend.dtos.yeucau.ReliefEvidenceUploadResponse;
import com.example.cuutro_backend.repositories.AdminYeuCauJdbcRepository;
import com.example.cuutro_backend.repositories.volunteer.VolunteerVerificationJdbcRepository;
import com.example.cuutro_backend.security.CurrentUserProvider;
import com.example.cuutro_backend.services.yeucau.AdminYeuCauService;
import com.example.cuutro_backend.services.yeucau.ReliefEvidenceStorageService;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class VolunteerVerificationService {
    private final VolunteerVerificationJdbcRepository repository;
    private final AdminYeuCauJdbcRepository adminYeuCauJdbcRepository;
    private final CurrentUserProvider currentUserProvider;
    private final AdminYeuCauService adminYeuCauService;
    private final ReliefEvidenceStorageService reliefEvidenceStorageService;
    private final ObjectMapper objectMapper;

    public VolunteerVerificationDtos.ListResponse getAssigned(String q, int page, int size) {
        UUID volunteerId = currentUserProvider.requireUserId();
        int safePage = Math.max(page, 0);
        int safeSize = Math.max(1, Math.min(50, size));
        String query = q == null ? "" : q.trim();
        List<VolunteerVerificationDtos.ListItemResponse> items =
                repository.findAssignedList(volunteerId, query, safePage, safeSize);
        long total = repository.countAssignedList(volunteerId, query);
        return new VolunteerVerificationDtos.ListResponse(items, total, safePage, safeSize);
    }

    /** Đọc cột {@code volunteer_checklist_json} từ map hàng chi tiết ( JDBC ). */
    private List<VolunteerVerificationDtos.VolunteerChecklistItemDto> parseVolunteerChecklistJson(Map<String, Object> row) {
        Object raw = row.get("volunteer_checklist_json");
        if (raw == null) {
            return List.of();
        }
        String s = String.valueOf(raw).trim();
        if (s.isEmpty() || "null".equalsIgnoreCase(s)) {
            return List.of();
        }
        try {
            JsonNode arr = objectMapper.readTree(s);
            if (!arr.isArray()) {
                return List.of();
            }
            List<VolunteerVerificationDtos.VolunteerChecklistItemDto> out = new ArrayList<>();
            for (JsonNode n : arr) {
                String code = n.path("code").asText("");
                Boolean done = null;
                if (n.has("done") && !n.get("done").isNull()) {
                    done = n.get("done").asBoolean();
                }
                out.add(new VolunteerVerificationDtos.VolunteerChecklistItemDto(code, done));
            }
            return out;
        } catch (Exception ex) {
            return List.of();
        }
    }

    public VolunteerVerificationDtos.DetailResponse getDetail(UUID requestId) {
        UUID volunteerId = currentUserProvider.requireUserId();
        Map<String, Object> row = repository.findDetailRow(volunteerId, requestId);
        if (row == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy yêu cầu đã được giao");
        }
        return new VolunteerVerificationDtos.DetailResponse(
                uuid(row, "request_id"),
                codeFromId(uuid(row, "request_id")),
                text(row, "title"),
                text(row, "severity"),
                text(row, "status"),
                text(row, "contact_name"),
                text(row, "contact_phone"),
                text(row, "contact_email"),
                text(row, "sender_type"),
                text(row, "address_text"),
                text(row, "incident_type"),
                integer(row, "affected_people"),
                integer(row, "households"),
                text(row, "description"),
                "",
                text(row, "verify_status"),
                text(row, "verify_note"),
                text(row, "authority_contact"),
                text(row, "recommendation"),
                integer(row, "confidence_percent"),
                offsetDateTime(row, "assigned_at"),
                offsetDateTime(row, "due_at"),
                text(row, "volunteer_report_submitted_at"),
                repository.findNeeds(requestId),
                repository.findEvidence(requestId, volunteerId),
                repository.findAudit(requestId),
                parseVolunteerChecklistJson(row)
        );
    }

    public void saveDraft(UUID requestId, VolunteerVerificationDtos.SaveDraftRequest body) {
        UUID volunteerId = currentUserProvider.requireUserId();
        int updated = repository.updateVolunteerDraft(
                volunteerId, requestId, body.verifyNote(), body.recommendation(), body.checklist());
        if (updated <= 0) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy bản ghi xác minh để lưu nháp");
        }
    }

    public void submit(UUID requestId, VolunteerVerificationDtos.SubmitReportRequest body) {
        UUID volunteerId = currentUserProvider.requireUserId();
        Map<String, Object> row = repository.findDetailRow(volunteerId, requestId);
        if (row == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy yêu cầu đã được giao");
        }
        String already = text(row, "volunteer_report_submitted_at");
        String verifyStatus = text(row, "verify_status");
        String requestStatus = text(row, "status");
        boolean canResubmit = isReverifyRequested(verifyStatus) || isReverifyRequested(requestStatus);
        if (already != null && !already.isBlank() && !canResubmit) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Báo cáo đã được gửi, không gửi lại.");
        }
        int updated = repository.submitVolunteerReport(
                volunteerId, requestId, body.verifyNote(), body.recommendation(), body.checklist());
        if (updated <= 0) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy bản ghi xác minh để gửi báo cáo");
        }
        // Chuyển trạng thái yêu cầu sang "Đã gửi báo cáo, chờ admin duyệt" để dễ lọc / xử lý ở danh sách admin.
        String currentStatus = requestStatus == null ? "" : requestStatus.trim().toUpperCase();
        if ("FIELD_VERIFYING".equals(currentStatus)
                || "NEED_MORE_INFO".equals(currentStatus)
                || "TRIAGE_PENDING".equals(currentStatus)
                || "SUBMITTED".equals(currentStatus)) {
            adminYeuCauJdbcRepository.updateStatus(requestId, "FIELD_VERIFIED_SUBMITTED", null);
        }
    }

    private static boolean isReverifyRequested(String verifyStatus) {
        String v = verifyStatus == null ? "" : verifyStatus.trim().toUpperCase();
        // các trạng thái Admin yêu cầu bổ sung / xác minh lại
        return switch (v) {
            case "NEED_MORE_INFO", "WAITING_MORE_INFO", "NEED_MORE", "WAITING_MORE", "REVERIFY", "REVERIFY_REQUESTED" -> true;
            default -> false;
        };
    }

    public void doAction(UUID requestId, VolunteerVerificationDtos.ActionRequest body) {
        UUID volunteerId = currentUserProvider.requireUserId();
        String action = text(body.actionCode());
        String mapped = switch (action) {
            case "CONTACTED" -> "IN_FIELD";
            case "IN_FIELD" -> "IN_FIELD";
            case "NEED_MORE" -> "WAITING_MORE_INFO";
            case "REJECT" -> "REJECTED";
            default -> "NOT_STARTED";
        };
        int updated = repository.updateVolunteerAction(volunteerId, requestId, mapped, body.note());
        if (updated <= 0) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không thể cập nhật trạng thái tác vụ");
        }
    }

    /** Full admin-shaped relief request for the edit form; only when this volunteer is assigned on tiền trạm. */
    public AdminReliefRequestDtos.DetailResponse getReliefEditDetail(UUID requestId) {
        assertAssignedToVerification(requestId);
        return adminYeuCauService.getDetail(requestId);
    }

    /** Same patch rules as admin update; only assignee volunteer may call. */
    public AdminReliefRequestDtos.DetailResponse patchReliefEdit(UUID requestId, AdminReliefRequestDtos.UpsertRequest body) {
        assertAssignedToVerification(requestId);
        return adminYeuCauService.updateByAdmin(requestId, body);
    }

    @Transactional
    public VolunteerVerificationDtos.UploadEvidenceResponse uploadEvidence(UUID requestId, String kind, List<MultipartFile> files) {
        UUID volunteerId = currentUserProvider.requireUserId();
        if (repository.findDetailRow(volunteerId, requestId) == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy yêu cầu đã được giao");
        }
        List<MultipartFile> safeFiles = files == null ? List.of() : files;
        ReliefEvidenceUploadResponse stored = reliefEvidenceStorageService.store(kind, safeFiles);
        for (ReliefEvidenceUploadResponse.FileItem fi : stored.files()) {
            repository.insertAttachmentAndLinkToRequest(requestId, volunteerId, fi.fileUrl(), fi.mimeType(), fi.fileSize());
        }
        return new VolunteerVerificationDtos.UploadEvidenceResponse(repository.findEvidence(requestId, volunteerId));
    }

    private void assertAssignedToVerification(UUID requestId) {
        UUID volunteerId = currentUserProvider.requireUserId();
        Map<String, Object> row = repository.findDetailRow(volunteerId, requestId);
        if (row == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy yêu cầu đã được giao");
        }
    }

    private static String codeFromId(UUID id) {
        String compact = id.toString().replace("-", "").toUpperCase();
        return "YC-" + compact.substring(0, 8);
    }

    private static UUID uuid(Map<String, Object> row, String key) {
        return (UUID) row.get(key);
    }

    private static String text(Map<String, Object> row, String key) {
        Object value = row.get(key);
        return value == null ? "" : String.valueOf(value);
    }

    private static Integer integer(Map<String, Object> row, String key) {
        Object value = row.get(key);
        if (value instanceof Integer i) return i;
        if (value == null) return 0;
        try {
            return Integer.parseInt(String.valueOf(value));
        } catch (Exception ex) {
            return 0;
        }
    }

    private static String text(String value) {
        return value == null ? "" : value.trim().toUpperCase();
    }

    private static OffsetDateTime offsetDateTime(Map<String, Object> row, String key) {
        Object v = row.get(key);
        if (v == null) {
            return null;
        }
        if (v instanceof OffsetDateTime odt) {
            return odt;
        }
        if (v instanceof Timestamp ts) {
            return ts.toInstant().atZone(ZoneId.systemDefault()).toOffsetDateTime();
        }
        return null;
    }
}

