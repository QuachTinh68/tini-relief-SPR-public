package com.example.cuutro_backend.services.yeucau;

import java.util.List;
import java.util.Locale;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import com.example.cuutro_backend.dtos.yeucau.CreateReliefRequestRequest;
import com.example.cuutro_backend.dtos.yeucau.ReliefEvidenceUploadResponse;
import com.example.cuutro_backend.dtos.yeucau.ReliefRequestListItemResponse;
import com.example.cuutro_backend.dtos.yeucau.ReliefRequestResponse;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.example.cuutro_backend.dtos.tiepnhan.VolunteerReceiptDtos;
import com.example.cuutro_backend.repositories.YeuCauRepository;
import com.example.cuutro_backend.repositories.volunteer.VolunteerReceiptJdbcRepository;
import com.example.cuutro_backend.services.auth.JwtService;
import com.example.cuutro_backend.utils.SecurityHeaderUtil;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class YeuCauService {
    private final YeuCauRepository yeuCauRepository;
    private final VolunteerReceiptJdbcRepository volunteerReceiptJdbcRepository;
    private final JwtService jwtService;
    private final ObjectMapper objectMapper;
    private final ReliefEvidenceStorageService reliefEvidenceStorageService;

    @Transactional
    public ReliefRequestResponse create(String authorizationHeader, CreateReliefRequestRequest request) {
        UUID userId = requireUserId(authorizationHeader);
        UUID requestId = yeuCauRepository.create(userId, request);
        yeuCauRepository.replaceRequesterEvidenceAttachments(requestId, userId, request.evidence());
        ReliefRequestResponse response = yeuCauRepository.findByIdForRequester(userId, requestId);
        if (response == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy yêu cầu sau khi tạo");
        }
        return response;
    }

    public List<ReliefRequestListItemResponse> findMine(String authorizationHeader) {
        UUID userId = requireUserId(authorizationHeader);
        return yeuCauRepository.findByRequester(userId);
    }

    public List<VolunteerReceiptDtos.VatPhamOption> searchVatPham(String q, String kind, int size) {
        return volunteerReceiptJdbcRepository.searchVatPham(q, kind, size);
    }

    public ReliefRequestResponse findById(String authorizationHeader, UUID requestId) {
        UUID userId = requireUserId(authorizationHeader);
        ReliefRequestResponse response = yeuCauRepository.findByIdForRequester(userId, requestId);
        if (response == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy yêu cầu hoặc bạn không có quyền truy cập");
        }
        return response;
    }

    @Transactional
    public ReliefRequestResponse update(String authorizationHeader, UUID requestId, CreateReliefRequestRequest request) {
        UUID userId = requireUserId(authorizationHeader);
        ReliefRequestResponse current = yeuCauRepository.findByIdForRequester(userId, requestId);
        if (current == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy yêu cầu hoặc bạn không có quyền truy cập");
        }

        String status = normalizeStatus(current.status());
        boolean fullEditable = isFullEditable(status);
        boolean supplementOnly = isSupplementOnly(status);

        if (!fullEditable && !supplementOnly) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Yêu cầu đã được xác nhận, vui lòng tạo yêu cầu mới nếu nội dung thay đổi lớn"
            );
        }

        if (supplementOnly && hasNonSupplementChange(current, request)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Yêu cầu đang được xác minh, bạn chỉ có thể bổ sung thông tin"
            );
        }

        if (fullEditable && hasScopeChange(current, request)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Yêu cầu đã thay đổi phạm vi nghiệp vụ, vui lòng tạo yêu cầu mới để xử lý đúng quy trình"
            );
        }

        String beforeJson = buildAuditSnapshot(current, status, false, List.of());
        List<String> changedFields = detectChangedFields(current, request);
        String afterJson = buildAuditAfterSnapshot(current, request, status, changedFields);
        String metaPatchJson = buildMetaPatchJson(request, status);

        int updated;
        if (supplementOnly) {
            updated = yeuCauRepository.updateSupplementByRequester(
                    userId,
                    requestId,
                    userId.toString(),
                    metaPatchJson,
                    beforeJson,
                    afterJson,
                    status
            );
        } else {
            updated = yeuCauRepository.updateFullByRequester(
                    userId,
                    requestId,
                    userId.toString(),
                    metaPatchJson,
                    beforeJson,
                    afterJson,
                    status,
                    request
            );
        }

        if (updated <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Không thể cập nhật yêu cầu ở trạng thái hiện tại");
        }
        yeuCauRepository.replaceRequesterEvidenceAttachments(requestId, userId, request.evidence());
        ReliefRequestResponse response = yeuCauRepository.findByIdForRequester(userId, requestId);
        if (response == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy yêu cầu sau khi cập nhật");
        }
        return response;
    }

    public ReliefEvidenceUploadResponse uploadEvidence(
            String authorizationHeader,
            String kind,
            List<MultipartFile> files
    ) {
        requireUserId(authorizationHeader);
        return reliefEvidenceStorageService.store(kind, files);
    }

    private UUID requireUserId(String authorizationHeader) {
        String token = SecurityHeaderUtil.extractBearerToken(authorizationHeader);
        if (token == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Cần đăng nhập để thực hiện chức năng này");
        }
        try {
            return jwtService.validateAccessToken(token).userId();
        } catch (Exception ex) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Token không hợp lệ hoặc đã hết hạn");
        }
    }

    private String normalizeStatus(String value) {
        return String.valueOf(value == null ? "" : value).trim().toUpperCase(Locale.ROOT);
    }

    private boolean isFullEditable(String status) {
        return List.of("DRAFT", "SUBMITTED", "TRIAGE_PENDING", "NEED_MORE_INFO").contains(status);
    }

    private boolean isSupplementOnly(String status) {
        return "FIELD_VERIFYING".equals(status);
    }

    private boolean hasNonSupplementChange(ReliefRequestResponse current, CreateReliefRequestRequest request) {
        if (!equalsText(current.title(), request.title())) return true;
        if (!equalsText(current.severity(), request.severity())) return true;
        if (!equalsText(current.addressText(), request.addressText())) return true;
        if (!equalsText(current.lat(), toPlainText(request.lat()))) return true;
        if (!equalsText(current.lng(), toPlainText(request.lng()))) return true;
        if (!equalsText(current.incidentType(), request.incidentType())) return true;
        if (needsSignature(current) != requestedNeedsSignature(request)) return true;
        if (beneficiariesSignature(current) != requestedBeneficiariesSignature(request)) return true;
        return false;
    }

    private boolean hasScopeChange(ReliefRequestResponse current, CreateReliefRequestRequest request) {
        if (!equalsText(current.addressText(), request.addressText())) return true;
        if (!equalsText(current.lat(), toPlainText(request.lat()))) return true;
        if (!equalsText(current.lng(), toPlainText(request.lng()))) return true;
        if (!equalsText(current.incidentType(), request.incidentType())) return true;
        if (needsSignature(current) != requestedNeedsSignature(request)) return true;
        return beneficiariesSignature(current) != requestedBeneficiariesSignature(request);
    }

    private long needsSignature(ReliefRequestResponse current) {
        return current.needs().stream()
                .map(n -> normalizeStatus(n.kind()) + "|" + normalizeText(n.name()))
                .sorted()
                .reduce("", (a, b) -> a + "||" + b)
                .hashCode();
    }

    private long requestedNeedsSignature(CreateReliefRequestRequest request) {
        return request.needs().stream()
                .map(n -> normalizeStatus(n.kind()) + "|" + normalizeText(n.name()))
                .sorted()
                .reduce("", (a, b) -> a + "||" + b)
                .hashCode();
    }

    private long beneficiariesSignature(ReliefRequestResponse current) {
        if (current.beneficiaries() == null) return 0;
        return current.beneficiaries().stream()
                .map(b -> normalizeStatus(b.kind()) + "|" + normalizeText(b.name()))
                .sorted()
                .reduce("", (a, b) -> a + "||" + b)
                .hashCode();
    }

    private long requestedBeneficiariesSignature(CreateReliefRequestRequest request) {
        if (request.beneficiaries() == null) return 0;
        return request.beneficiaries().stream()
                .map(b -> normalizeStatus(b.kind()) + "|" + normalizeText(b.name()))
                .sorted()
                .reduce("", (a, b) -> a + "||" + b)
                .hashCode();
    }

    private String normalizeText(String value) {
        return String.valueOf(value == null ? "" : value).trim().toLowerCase(Locale.ROOT);
    }

    private boolean equalsText(String left, String right) {
        return normalizeText(left).equals(normalizeText(right));
    }

    private String toPlainText(Object value) {
        return value == null ? "" : String.valueOf(value);
    }

    private List<String> detectChangedFields(ReliefRequestResponse current, CreateReliefRequestRequest request) {
        List<String> changed = new java.util.ArrayList<>();
        if (!equalsText(current.title(), request.title())) changed.add("title");
        if (!equalsText(current.description(), request.description())) changed.add("description");
        if (!equalsText(current.severity(), request.severity())) changed.add("severity");
        if (!equalsText(current.contactName(), request.contactName())) changed.add("contactName");
        if (!equalsText(current.contactPhone(), request.contactPhone())) changed.add("contactPhone");
        if (!equalsText(current.addressText(), request.addressText())) changed.add("addressText");
        if (!equalsText(current.lat(), toPlainText(request.lat()))) changed.add("lat");
        if (!equalsText(current.lng(), toPlainText(request.lng()))) changed.add("lng");
        if (!equalsText(current.incidentType(), request.incidentType())) changed.add("incidentType");
        if (needsSignature(current) != requestedNeedsSignature(request)) changed.add("needs");
        if (beneficiariesSignature(current) != requestedBeneficiariesSignature(request)) changed.add("beneficiaries");
        return changed;
    }

    private String buildAuditSnapshot(
            ReliefRequestResponse current,
            String status,
            boolean after,
            List<String> changedFields
    ) {
        ObjectNode node = objectMapper.createObjectNode();
        node.put("status", status);
        node.put("title", current.title());
        node.put("severity", current.severity());
        node.put("addressText", current.addressText());
        node.put("incidentType", current.incidentType());
        node.put("needsCount", current.needs() == null ? 0 : current.needs().size());
        node.put("beneficiariesCount", current.beneficiaries() == null ? 0 : current.beneficiaries().size());
        node.put("editedAfterAdminIntake", !List.of("DRAFT", "SUBMITTED").contains(status));
        node.put("snapshotType", after ? "after" : "before");
        ArrayNode changed = node.putArray("changedFields");
        changedFields.forEach(changed::add);
        return node.toString();
    }

    private String buildAuditAfterSnapshot(
            ReliefRequestResponse current,
            CreateReliefRequestRequest request,
            String status,
            List<String> changedFields
    ) {
        ObjectNode node = objectMapper.createObjectNode();
        String nextStatus = "NEED_MORE_INFO".equals(status) ? "SUBMITTED" : status;
        node.put("status", nextStatus);
        node.put("title", request.title());
        node.put("severity", request.severity());
        node.put("addressText", request.addressText());
        node.put("incidentType", request.incidentType());
        node.put("needsCount", request.needs() == null ? 0 : request.needs().size());
        node.put("beneficiariesCount", request.beneficiaries() == null ? 0 : request.beneficiaries().size());
        node.put("editedAfterAdminIntake", !List.of("DRAFT", "SUBMITTED").contains(status));
        node.put("snapshotType", "after");
        ArrayNode changed = node.putArray("changedFields");
        changedFields.forEach(changed::add);
        return node.toString();
    }

    private String buildMetaPatchJson(CreateReliefRequestRequest request, String status) {
        ObjectNode root = objectMapper.createObjectNode();
        root.put("senderType", normalizeMessage(request.senderType()) == null ? "" : normalizeMessage(request.senderType()));
        root.put("contactEmail", normalizeMessage(request.contactEmail()) == null ? "" : normalizeMessage(request.contactEmail()));
        root.put("contactAddress", normalizeMessage(request.contactAddress()) == null ? "" : normalizeMessage(request.contactAddress()));
        root.put("contactNote", normalizeMessage(request.contactNote()) == null ? "" : normalizeMessage(request.contactNote()));
        root.put("incidentType", normalizeMessage(request.incidentType()) == null ? "" : normalizeMessage(request.incidentType()));
        root.put("locationNote", normalizeMessage(request.locationNote()) == null ? "" : normalizeMessage(request.locationNote()));
        root.put("otpVerified", request.otpVerified());
        root.put("urgent", request.urgent());
        root.put("_description", normalizeMessage(request.description()) == null ? "" : normalizeMessage(request.description()));
        root.put("editedAfterSubmit", true);
        root.put("editedAtStatus", status);
        root.put("notifyAdminPendingReview", List.of("SUBMITTED", "TRIAGE_PENDING", "NEED_MORE_INFO").contains(status));

        ArrayNode groups = root.putArray("vulnerableGroups");
        if (request.vulnerableGroups() != null) {
            request.vulnerableGroups().forEach(groups::add);
        }

        ObjectNode evidence = objectMapper.createObjectNode();
        ArrayNode imageNames = evidence.putArray("imageNames");
        if (request.evidence() != null && request.evidence().imageNames() != null) {
            request.evidence().imageNames().forEach(imageNames::add);
        }
        ArrayNode docNames = evidence.putArray("docNames");
        if (request.evidence() != null && request.evidence().docNames() != null) {
            request.evidence().docNames().forEach(docNames::add);
        }
        evidence.put("note", request.evidence() == null ? "" : (normalizeMessage(request.evidence().note()) == null ? "" : normalizeMessage(request.evidence().note())));
        root.set("evidence", evidence);

        return root.toString();
    }

    private String normalizeMessage(String s) {
        if (s == null) return null;
        String v = s.trim();
        return v.isEmpty() ? null : v;
    }
}
