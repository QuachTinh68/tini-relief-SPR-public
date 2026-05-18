package com.example.cuutro_backend.repositories;

import java.math.BigDecimal;
import java.sql.Timestamp;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

import org.springframework.dao.EmptyResultDataAccessException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import com.example.cuutro_backend.dtos.yeucau.CreateReliefRequestRequest;
import com.example.cuutro_backend.dtos.yeucau.ReliefRequestListItemResponse;
import com.example.cuutro_backend.dtos.yeucau.ReliefRequestResponse;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;

import lombok.RequiredArgsConstructor;

@Repository
@RequiredArgsConstructor
public class YeuCauRepository {
    private static final TypeReference<List<String>> STRING_LIST_TYPE = new TypeReference<>() {};
    private static final Set<String> FULL_EDITABLE_STATUSES = Set.of("DRAFT", "SUBMITTED", "TRIAGE_PENDING", "NEED_MORE_INFO");
    private static final Set<String> SUPPLEMENT_ONLY_STATUSES = Set.of("FIELD_VERIFYING");
    private static final Set<String> QUEUE_STATUSES = Set.of("SUBMITTED", "TRIAGE_PENDING", "NEED_MORE_INFO");

    private final JdbcTemplate jdbcTemplate;
    private final ObjectMapper objectMapper;

    public UUID create(UUID requesterUserId, CreateReliefRequestRequest request) {
        UUID requestId = UUID.randomUUID();
        String vulnerableJson = serializeVulnerableJson(request);

        jdbcTemplate.update("""
                insert into yeu_cau(
                    id, requester_user_id, created_by_user_id, title, description, severity,
                    contact_name, contact_phone, address_text, lat, lng, affected_people,
                    vulnerable_json, is_sos, request_submitter_type
                ) values (?, ?, ?, ?, ?, ?::severity_level, ?, ?, ?, ?, ?, ?, ?::jsonb, ?, ?)
                """,
                requestId,
                requesterUserId,
                requesterUserId,
                request.title(),
                request.description() == null ? "" : request.description(),
                request.severity(),
                request.contactName(),
                request.contactPhone(),
                request.addressText(),
                request.lat(),
                request.lng(),
                request.affectedPeople(),
                vulnerableJson,
                request.urgent(),
                normalizeSubmitterType(request.requestSubmitterType())
        );

        replaceBeneficiaries(requestId, request.beneficiaries());
        for (CreateReliefRequestRequest.NeedPayload need : request.needs()) {
            insertNeed(requestId, need);
        }
        return requestId;
    }

    public int updateFullByRequester(
            UUID requesterUserId,
            UUID requestId,
            String actorUserIdText,
            String metaPatchJson,
            String beforeJson,
            String afterJson,
            String currentStatus,
            CreateReliefRequestRequest request
    ) {
        int updated = jdbcTemplate.update("""
                update yeu_cau
                set
                  title = ?,
                  description = ?,
                  severity = ?::severity_level,
                  contact_name = ?,
                  contact_phone = ?,
                  address_text = ?,
                  lat = ?,
                  lng = ?,
                  affected_people = ?,
                  vulnerable_json = (coalesce(vulnerable_json, '{}'::jsonb) || ?::jsonb)
                                    || jsonb_build_object(
                                        'editedAfterSubmit', true,
                                        'editedAt', now(),
                                        'editedByRequesterId', cast(? as text),
                                        'editMode', 'FULL'
                                    ),
                  is_sos = ?,
                  status = case when status = cast('NEED_MORE_INFO' as yeu_cau_status)
                                then cast('SUBMITTED' as yeu_cau_status)
                                else status end,
                  updated_at = now()
                where id = ?
                  and requester_user_id = ?
                  and status in (
                    cast('DRAFT' as yeu_cau_status),
                    cast('SUBMITTED' as yeu_cau_status),
                    cast('NEED_MORE_INFO' as yeu_cau_status),
                    cast('TRIAGE_PENDING' as yeu_cau_status)
                  )
                """,
                request.title(),
                request.description() == null ? "" : request.description(),
                request.severity(),
                request.contactName(),
                request.contactPhone(),
                request.addressText(),
                request.lat(),
                request.lng(),
                request.affectedPeople(),
                metaPatchJson,
                actorUserIdText,
                request.urgent(),
                requestId,
                requesterUserId
        );

        if (updated <= 0) {
            return 0;
        }

        replaceBeneficiaries(requestId, request.beneficiaries());
        replaceNeeds(requestId, request.needs());
        insertRequesterEditAudit(requestId, requesterUserId, beforeJson, afterJson, currentStatus, "FULL");
        if (QUEUE_STATUSES.contains(currentStatus)) {
            insertPendingQueueNotificationAudit(requestId, requesterUserId);
        }
        return updated;
    }

    public int updateSupplementByRequester(
            UUID requesterUserId,
            UUID requestId,
            String actorUserIdText,
            String metaPatchJson,
            String beforeJson,
            String afterJson,
            String currentStatus
    ) {
        int updated = jdbcTemplate.update("""
                update yeu_cau
                set
                  description = ?,
                  vulnerable_json = (coalesce(vulnerable_json, '{}'::jsonb) || ?::jsonb)
                                    || jsonb_build_object(
                                        'editedAfterSubmit', true,
                                        'editedAt', now(),
                                        'editedByRequesterId', cast(? as text),
                                        'editMode', 'SUPPLEMENT'
                                    ),
                  updated_at = now()
                where id = ?
                  and requester_user_id = ?
                  and status = cast('FIELD_VERIFYING' as yeu_cau_status)
                """,
                parseDescriptionFromMetaPatch(metaPatchJson),
                metaPatchJson,
                actorUserIdText,
                requestId,
                requesterUserId
        );

        if (updated <= 0) {
            return 0;
        }
        insertRequesterEditAudit(requestId, requesterUserId, beforeJson, afterJson, currentStatus, "SUPPLEMENT");
        return updated;
    }

    public void replaceRequesterEvidenceAttachments(
            UUID requestId,
            UUID requesterUserId,
            CreateReliefRequestRequest.EvidencePayload evidence
    ) {
        List<UUID> oldAttachmentIds = jdbcTemplate.query("""
                select attachment_id
                from entity_attachment
                where entity_type = 'yeu_cau' and entity_id = ?
                """, (rs, __) -> rs.getObject("attachment_id", UUID.class), requestId);

        jdbcTemplate.update("""
                delete from entity_attachment
                where entity_type = 'yeu_cau' and entity_id = ?
                """, requestId);

        for (UUID oldId : oldAttachmentIds) {
            jdbcTemplate.update("""
                    delete from attachment
                    where id = ?
                      and not exists (
                          select 1
                          from entity_attachment
                          where attachment_id = ?
                      )
                    """, oldId, oldId);
        }

        if (evidence == null) return;
        List<String> imageUrls = sanitizeEvidenceUrls(evidence.imageNames());
        List<String> docUrls = sanitizeEvidenceUrls(evidence.docNames());
        for (String url : imageUrls) {
            insertAttachmentLink(requestId, requesterUserId, url, inferMimeType(url, "image"));
        }
        for (String url : docUrls) {
            insertAttachmentLink(requestId, requesterUserId, url, inferMimeType(url, "doc"));
        }
    }

    public ReliefRequestResponse findById(UUID id) {
        return findByIdInternal("id = ?", id);
    }

    public ReliefRequestResponse findByIdForRequester(UUID requesterUserId, UUID id) {
        return findByIdInternal("id = ? and requester_user_id = ?", id, requesterUserId);
    }

    private ReliefRequestResponse findByIdInternal(String conditionSql, Object... args) {
        Map<String, Object> row;
        try {
            row = jdbcTemplate.queryForMap("""
                    select id, status::text as status, title, description, severity::text as severity,
                           contact_name, contact_phone, address_text, created_at, updated_at, vulnerable_json,
                           affected_people, lat, lng, request_submitter_type
                    from yeu_cau
                    where %s
                    """.formatted(conditionSql), args);
        } catch (EmptyResultDataAccessException ex) {
            return null;
        }

        List<ReliefRequestResponse.NeedSummary> needs = jdbcTemplate.query("""
                select y.id,
                       y.kind::text as kind,
                       y.vat_pham_id,
                       coalesce(vp.name, y.ten_tu_do, '') as name,
                       y.unit,
                       y.qty,
                       y.amount,
                       y.note
                from yeu_cau_nhu_cau y
                left join vat_pham vp on vp.id = y.vat_pham_id
                where y.yeu_cau_id = ?
                order by y.kind, coalesce(vp.name, y.ten_tu_do) nulls last
                """, (rs, __) -> new ReliefRequestResponse.NeedSummary(
                rs.getObject("id", UUID.class),
                rs.getString("kind"),
                rs.getString("name"),
                rs.getObject("vat_pham_id", UUID.class),
                rs.getString("unit"),
                decimalText(rs.getBigDecimal("qty")),
                decimalText(rs.getBigDecimal("amount")),
                rs.getString("note")
        ), (UUID) row.get("id"));

        List<ReliefRequestResponse.BeneficiarySummary> beneficiaries = jdbcTemplate.query("""
                select id, kind, name, phone, address_text, affected_people, relation, note, is_primary
                from yeu_cau_beneficiary
                where yeu_cau_id = ?
                order by created_at asc, id asc
                """, (rs, __) -> new ReliefRequestResponse.BeneficiarySummary(
                rs.getObject("id", UUID.class),
                safeText(rs.getString("kind")),
                safeText(rs.getString("name")),
                safeText(rs.getString("phone")),
                safeText(rs.getString("address_text")),
                (Integer) rs.getObject("affected_people"),
                safeText(rs.getString("relation")),
                safeText(rs.getString("note")),
                rs.getObject("is_primary") == null ? false : rs.getBoolean("is_primary")
        ), (UUID) row.get("id"));

        JsonNode meta = parseJson(row.get("vulnerable_json"));
        JsonNode evidence = meta.path("evidence");
        List<Map<String, Object>> attachmentRows = jdbcTemplate.queryForList("""
                select a.file_url, coalesce(a.mime_type, '') as mime_type
                from entity_attachment ea
                join attachment a on a.id = ea.attachment_id
                where ea.entity_type = 'yeu_cau' and ea.entity_id = ?
                order by ea.created_at desc
                """, row.get("id"));
        List<String> imageUrls = new ArrayList<>();
        List<String> docUrls = new ArrayList<>();
        for (Map<String, Object> item : attachmentRows) {
            String url = safeText(item.get("file_url"));
            if (url.isBlank()) continue;
            String mime = safeText(item.get("mime_type")).toLowerCase(Locale.ROOT);
            if (mime.startsWith("image/")) imageUrls.add(url);
            else docUrls.add(url);
        }
        if (imageUrls.isEmpty() && docUrls.isEmpty()) {
            imageUrls = parseStringList(evidence.path("imageNames"));
            docUrls = parseStringList(evidence.path("docNames"));
        }
        String senderType = meta.path("senderType").asText("");
        String contactEmail = meta.path("contactEmail").asText("");
        String contactAddress = meta.path("contactAddress").asText("");
        String contactRole = meta.path("contactRole").asText("");
        String contactNote = meta.path("contactNote").asText("");
        boolean otpVerified = meta.path("otpVerified").asBoolean(false);
        String locationNote = meta.path("locationNote").asText("");
        boolean urgent = meta.path("urgent").asBoolean(false);
        List<String> vulnerableGroups = parseStringList(meta.path("vulnerableGroups"));

        UUID campaignId = jdbcTemplate.query("""
                select id
                from chien_dich
                where yeu_cau_id = ?
                order by created_at desc
                limit 1
                """, rs -> rs.next() ? rs.getObject("id", UUID.class) : null, (UUID) row.get("id"));

        return new ReliefRequestResponse(
                (UUID) row.get("id"),
                codeFromId((UUID) row.get("id")),
                safeText(row.get("status")),
                safeText(row.get("title")),
                safeText(row.get("description")),
                safeText(row.get("severity")),
                senderType,
                safeText(row.get("contact_name")),
                safeText(row.get("contact_phone")),
                contactEmail,
                contactAddress,
                contactRole,
                contactNote,
                safeText(row.get("address_text")),
                decimalText(asBigDecimal(row.get("lat"))),
                decimalText(asBigDecimal(row.get("lng"))),
                asInteger(row.get("affected_people")),
                otpVerified,
                meta.path("incidentType").asText(""),
                locationNote,
                urgent,
                vulnerableGroups,
                toOffsetDateTime(row.get("created_at")),
                toOffsetDateTime(row.get("updated_at")),
                campaignId,
                resolveEditPermission(safeText(row.get("status")), campaignId != null),
                beneficiaries,
                needs,
                new ReliefRequestResponse.EvidenceSummary(
                        imageUrls,
                        docUrls,
                        evidence.path("note").asText("")
                )
        );
    }

    public List<ReliefRequestListItemResponse> findByRequester(UUID requesterUserId) {
        return jdbcTemplate.query("""
                select id, status::text as status, title, severity::text as severity, address_text, created_at, updated_at
                from yeu_cau
                where requester_user_id = ?
                order by created_at desc
                limit 50
                """, (rs, __) -> new ReliefRequestListItemResponse(
                rs.getObject("id", UUID.class),
                codeFromId(rs.getObject("id", UUID.class)),
                rs.getString("status"),
                rs.getString("title"),
                rs.getString("severity"),
                rs.getString("address_text"),
                rs.getObject("created_at", OffsetDateTime.class),
                rs.getObject("updated_at", OffsetDateTime.class)
        ), requesterUserId);
    }

    private String serializeVulnerableJson(CreateReliefRequestRequest request) {
        try {
            ObjectNode root = objectMapper.createObjectNode();
            root.put("senderType", safe(request.senderType()));
            root.put("contactEmail", safe(request.contactEmail()));
            root.put("contactAddress", safe(request.contactAddress()));
            root.put("contactRole", safe(request.contactRole()));
            root.put("contactNote", safe(request.contactNote()));
            root.put("incidentType", safe(request.incidentType()));
            root.put("locationNote", safe(request.locationNote()));
            root.put("otpVerified", request.otpVerified());
            root.put("urgent", request.urgent());
            root.set("vulnerableGroups", objectMapper.valueToTree(request.vulnerableGroups() == null ? List.of() : request.vulnerableGroups()));

            ObjectNode evidence = objectMapper.createObjectNode();
            if (request.evidence() != null) {
                evidence.set("imageNames", objectMapper.valueToTree(request.evidence().imageNames() == null ? List.of() : request.evidence().imageNames()));
                evidence.set("docNames", objectMapper.valueToTree(request.evidence().docNames() == null ? List.of() : request.evidence().docNames()));
                evidence.put("note", safe(request.evidence().note()));
            } else {
                evidence.set("imageNames", objectMapper.valueToTree(List.of()));
                evidence.set("docNames", objectMapper.valueToTree(List.of()));
                evidence.put("note", "");
            }
            root.set("evidence", evidence);
            return objectMapper.writeValueAsString(root);
        } catch (Exception ex) {
            throw new IllegalStateException("Không thể chuẩn hóa dữ liệu yêu cầu", ex);
        }
    }

    private JsonNode parseJson(Object raw) {
        if (raw == null) return objectMapper.createObjectNode();
        try {
            return objectMapper.readTree(String.valueOf(raw));
        } catch (Exception ex) {
            return objectMapper.createObjectNode();
        }
    }

    private List<String> parseStringList(JsonNode node) {
        if (node == null || node.isNull() || node.isMissingNode()) return List.of();
        try {
            return objectMapper.convertValue(node, STRING_LIST_TYPE);
        } catch (Exception ex) {
            return new ArrayList<>();
        }
    }

    private String safe(String value) {
        return value == null ? "" : value.trim();
    }

    private String safeText(Object value) {
        return value == null ? "" : String.valueOf(value);
    }

    private String decimalText(BigDecimal value) {
        if (value == null) return "";
        return value.stripTrailingZeros().toPlainString();
    }

    private BigDecimal asBigDecimal(Object value) {
        if (value instanceof BigDecimal decimal) return decimal;
        if (value == null) return null;
        try {
            return new BigDecimal(String.valueOf(value));
        } catch (Exception ex) {
            return null;
        }
    }

    private Integer asInteger(Object value) {
        if (value instanceof Integer integer) return integer;
        if (value == null) return null;
        try {
            return Integer.valueOf(String.valueOf(value));
        } catch (Exception ex) {
            return null;
        }
    }

    private OffsetDateTime toOffsetDateTime(Object value) {
        if (value instanceof OffsetDateTime offsetDateTime) return offsetDateTime;
        if (value instanceof Timestamp timestamp) return timestamp.toInstant().atOffset(ZoneOffset.ofHours(7));
        return null;
    }

    private String codeFromId(UUID id) {
        String compact = id.toString().replace("-", "").toUpperCase();
        return "YC-" + compact.substring(0, 8);
    }

    private String parseDescriptionFromMetaPatch(String metaPatchJson) {
        JsonNode root = parseJson(metaPatchJson);
        String description = root.path("_description").asText("");
        return description == null ? "" : description;
    }

    private List<String> sanitizeEvidenceUrls(List<String> rawUrls) {
        if (rawUrls == null || rawUrls.isEmpty()) return List.of();
        Set<String> out = new LinkedHashSet<>();
        for (String raw : rawUrls) {
            String value = String.valueOf(raw == null ? "" : raw).trim();
            if (value.isEmpty()) continue;
            String normalized = normalizeAttachmentUrl(value);
            if (normalized == null || normalized.isBlank()) continue;
            out.add(normalized);
        }
        return new ArrayList<>(out);
    }

    private void insertAttachmentLink(
            UUID requestId,
            UUID requesterUserId,
            String fileUrl,
            String mimeType
    ) {
        UUID attachmentId = UUID.randomUUID();
        jdbcTemplate.update("""
                insert into attachment(id, uploader_user_id, file_url, mime_type, file_size, is_public)
                values (?, ?, ?, ?, null, true)
                """,
                attachmentId,
                requesterUserId,
                fileUrl,
                mimeType
        );
        jdbcTemplate.update("""
                insert into entity_attachment(id, entity_type, entity_id, attachment_id)
                values (?, 'yeu_cau', ?, ?)
                """,
                UUID.randomUUID(),
                requestId,
                attachmentId
        );
    }

    private String inferMimeType(String fileUrl, String kind) {
        String ext = extensionOf(fileUrl);
        if ("image".equals(kind)) {
            if ("png".equals(ext)) return "image/png";
            if ("jpg".equals(ext) || "jpeg".equals(ext)) return "image/jpeg";
            if ("gif".equals(ext)) return "image/gif";
            if ("webp".equals(ext)) return "image/webp";
            if ("svg".equals(ext)) return "image/svg+xml";
            return "image/*";
        }
        if ("pdf".equals(ext)) return "application/pdf";
        if ("doc".equals(ext)) return "application/msword";
        if ("docx".equals(ext)) return "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
        if ("xls".equals(ext)) return "application/vnd.ms-excel";
        if ("xlsx".equals(ext)) return "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
        if ("ppt".equals(ext)) return "application/vnd.ms-powerpoint";
        if ("pptx".equals(ext)) return "application/vnd.openxmlformats-officedocument.presentationml.presentation";
        if ("zip".equals(ext)) return "application/zip";
        return "application/octet-stream";
    }

    private String extensionOf(String value) {
        String v = String.valueOf(value == null ? "" : value).trim();
        if (v.isEmpty()) return "";
        int q = v.indexOf('?');
        if (q >= 0) v = v.substring(0, q);
        int hash = v.indexOf('#');
        if (hash >= 0) v = v.substring(0, hash);
        int slash = v.lastIndexOf('/');
        String file = slash >= 0 ? v.substring(slash + 1) : v;
        int dot = file.lastIndexOf('.');
        if (dot < 0 || dot >= file.length() - 1) return "";
        return file.substring(dot + 1).toLowerCase(Locale.ROOT);
    }

    private String normalizeAttachmentUrl(String raw) {
        String value = String.valueOf(raw == null ? "" : raw).trim();
        if (value.isEmpty()) return null;
        if (value.regionMatches(true, 0, "/api/", 0, 5) || value.equalsIgnoreCase("/api")) return null;
        if (value.regionMatches(true, 0, "http://", 0, 7) || value.regionMatches(true, 0, "https://", 0, 8)) return value;
        if (value.startsWith("/media/")) return value;
        if (value.startsWith("media/")) return "/" + value;
        if (value.startsWith("/")) return value;
        return "/media/" + value.replaceFirst("^\\./+", "").replaceFirst("^/+", "");
    }

    private void replaceNeeds(UUID requestId, List<CreateReliefRequestRequest.NeedPayload> needs) {
        jdbcTemplate.update("""
                delete from yeu_cau_nhu_cau
                where yeu_cau_id = ?
                """, requestId);

        for (CreateReliefRequestRequest.NeedPayload need : needs) {
            insertNeed(requestId, need);
        }
    }

    private void insertNeed(UUID requestId, CreateReliefRequestRequest.NeedPayload need) {
        UUID vatPhamId = need.vatPhamId();
        String tenTuDo = vatPhamId == null ? need.name() : null;
        jdbcTemplate.update("""
                insert into yeu_cau_nhu_cau(id, yeu_cau_id, kind, vat_pham_id, ten_tu_do, unit, qty, amount, note)
                values (?, ?, ?::need_kind, ?, ?, ?, ?, ?, ?)
                """,
                UUID.randomUUID(),
                requestId,
                need.kind(),
                vatPhamId,
                tenTuDo,
                need.unit(),
                need.qty(),
                need.amount(),
                need.note()
        );
    }

    private void replaceBeneficiaries(UUID requestId, List<CreateReliefRequestRequest.BeneficiaryPayload> beneficiaries) {
        jdbcTemplate.update("""
                delete from yeu_cau_beneficiary
                where yeu_cau_id = ?
                """, requestId);

        if (beneficiaries == null || beneficiaries.isEmpty()) {
            return;
        }

        boolean hasPrimary = beneficiaries.stream().anyMatch(b -> Boolean.TRUE.equals(b.isPrimary()));
        int idx = 0;
        for (CreateReliefRequestRequest.BeneficiaryPayload b : beneficiaries) {
            boolean isPrimary = Boolean.TRUE.equals(b.isPrimary()) || (!hasPrimary && idx == 0);
            jdbcTemplate.update("""
                    insert into yeu_cau_beneficiary(
                      id, yeu_cau_id, kind, name, phone, address_text, affected_people, relation, note, is_primary
                    ) values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    UUID.randomUUID(),
                    requestId,
                    normalizeBeneficiaryKind(b.kind()),
                    b.name(),
                    b.phone(),
                    b.addressText(),
                    b.affectedPeople(),
                    b.relation(),
                    b.note(),
                    isPrimary
            );
            idx++;
        }
    }

    private String normalizeSubmitterType(String raw) {
        String v = safeText(raw).trim().toUpperCase(Locale.ROOT);
        if (v.isBlank()) return "SELF";
        return v;
    }

    private String normalizeBeneficiaryKind(String raw) {
        String v = safeText(raw).trim().toUpperCase(Locale.ROOT);
        if (v.isBlank()) return "INDIVIDUAL";
        return v;
    }

    private void insertRequesterEditAudit(
            UUID requestId,
            UUID actorUserId,
            String beforeJson,
            String afterJson,
            String currentStatus,
            String mode
    ) {
        jdbcTemplate.update("""
                insert into audit_log(entity_type, entity_id, action, actor_user_id, before_json, after_json)
                values ('yeu_cau', ?, ?, ?, cast(? as jsonb), cast(? as jsonb))
                """,
                requestId,
                "USER_EDIT_REQUEST",
                actorUserId,
                safeJson(beforeJson),
                safeJson(afterJson)
        );

        if ("FIELD_VERIFYING".equals(currentStatus)) {
            jdbcTemplate.update("""
                    insert into audit_log(entity_type, entity_id, action, actor_user_id, before_json, after_json)
                    values ('yeu_cau', ?, 'USER_SUPPLEMENT_DURING_VERIFICATION', ?, '{}'::jsonb, jsonb_build_object('mode', to_jsonb(cast(? as text))))
                    """,
                    requestId,
                    actorUserId,
                    mode
            );
        }
    }

    private void insertPendingQueueNotificationAudit(UUID requestId, UUID actorUserId) {
        jdbcTemplate.update("""
                insert into audit_log(entity_type, entity_id, action, actor_user_id, before_json, after_json)
                values ('yeu_cau', ?, 'ADMIN_REVIEW_REQUIRED_AFTER_USER_EDIT', ?, '{}'::jsonb, jsonb_build_object('notifyAdmin', true))
                """,
                requestId,
                actorUserId
        );
    }

    private String safeJson(String raw) {
        if (raw == null || raw.isBlank()) return "{}";
        return raw;
    }

    private ReliefRequestResponse.EditPermission resolveEditPermission(String status, boolean hasCampaign) {
        String normalized = String.valueOf(status == null ? "" : status).trim().toUpperCase();
        if (hasCampaign) {
            return new ReliefRequestResponse.EditPermission(
                    false,
                    false,
                    "Yêu cầu đã được xác nhận, vui lòng tạo yêu cầu mới nếu nội dung thay đổi lớn"
            );
        }
        if (FULL_EDITABLE_STATUSES.contains(normalized)) {
            return new ReliefRequestResponse.EditPermission(true, false, "");
        }
        if (SUPPLEMENT_ONLY_STATUSES.contains(normalized)) {
            return new ReliefRequestResponse.EditPermission(
                    false,
                    true,
                    "Yêu cầu đang được xác minh, bạn chỉ có thể bổ sung thông tin"
            );
        }
        return new ReliefRequestResponse.EditPermission(
                false,
                false,
                "Yêu cầu đã được xác nhận, vui lòng tạo yêu cầu mới nếu nội dung thay đổi lớn"
        );
    }
}
