package com.example.cuutro_backend.repositories;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import com.example.cuutro_backend.dtos.admin.requests.AdminReliefRequestDtos;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

import lombok.RequiredArgsConstructor;

@Repository
@RequiredArgsConstructor
public class AdminYeuCauJdbcRepository {
    private final JdbcTemplate jdbcTemplate;
    private final ObjectMapper objectMapper;

    private List<String> parseJsonTextArray(String rawJsonArrayText) {
        if (rawJsonArrayText == null || rawJsonArrayText.isBlank()) {
            return List.of();
        }
        try {
            JsonNode node = objectMapper.readTree(rawJsonArrayText);
            if (!node.isArray()) return List.of();
            List<String> out = new ArrayList<>();
            node.forEach((n) -> {
                String v = n.asText("");
                if (v != null && !v.isBlank()) out.add(v);
            });
            return out;
        } catch (Exception ignored) {
            return List.of();
        }
    }

    public boolean existsById(UUID id) {
        Long c = jdbcTemplate.queryForObject("select count(*) from yeu_cau where id = ?", Long.class, id);
        return c != null && c > 0;
    }

    public AdminReliefRequestDtos.StatsResponse queryStats() {
        return jdbcTemplate.queryForObject("""
                select
                    (select count(*) from yeu_cau) as total_count,
                    (select count(*) from yeu_cau where status in ('SUBMITTED','TRIAGE_PENDING')) as waiting_count,
                    (select count(*) from yeu_cau where status = 'NEED_MORE_INFO') as need_more_count,
                    (select count(*) from yeu_cau where status = 'FIELD_VERIFYING') as verifying_count,
                    (select count(*) from yeu_cau where status = 'VERIFIED') as verified_count
                """, (rs, __) -> new AdminReliefRequestDtos.StatsResponse(
                rs.getLong("total_count"),
                rs.getLong("waiting_count"),
                rs.getLong("need_more_count"),
                rs.getLong("verifying_count"),
                rs.getLong("verified_count")
        ));
    }

    public List<AdminReliefRequestDtos.ListItemResponse> queryList(String status, String severity, String q, int page, int size) {
        return jdbcTemplate.query("""
                select
                    y.id,
                    y.title,
                    coalesce(u.full_name, y.contact_name, 'Người gửi') as requester_name,
                    coalesce(y.contact_phone, '') as contact_phone,
                    coalesce(y.address_text, '') as address_text,
                    cast(y.severity as text) as severity,
                    cast(y.status as text) as status,
                    y.created_at
                from yeu_cau y
                left join users u on u.id = y.requester_user_id
                where (? = '' or cast(y.status as text) = ?)
                  and (? = '' or cast(y.severity as text) = ?)
                  and (
                        ? = ''
                        or y.title ilike ('%%' || ? || '%%')
                        or coalesce(u.full_name, y.contact_name, '') ilike ('%%' || ? || '%%')
                        or coalesce(y.contact_phone, '') ilike ('%%' || ? || '%%')
                        or coalesce(y.address_text, '') ilike ('%%' || ? || '%%')
                  )
                order by y.created_at desc
                limit ? offset ?
                """, (rs, __) -> {
            UUID id = rs.getObject("id", UUID.class);
            return new AdminReliefRequestDtos.ListItemResponse(
                    id,
                    codeFromId(id),
                    rs.getString("title"),
                    rs.getString("requester_name"),
                    rs.getString("contact_phone"),
                    rs.getString("address_text"),
                    rs.getString("severity"),
                    rs.getString("status"),
                    rs.getObject("created_at", java.time.OffsetDateTime.class)
            );
        }, status, status, severity, severity, q, q, q, q, q, size, page * size);
    }

    public long countList(String status, String severity, String q) {
        Long total = jdbcTemplate.queryForObject("""
                select count(*)
                from yeu_cau y
                left join users u on u.id = y.requester_user_id
                where (? = '' or cast(y.status as text) = ?)
                  and (? = '' or cast(y.severity as text) = ?)
                  and (
                        ? = ''
                        or y.title ilike ('%%' || ? || '%%')
                        or coalesce(u.full_name, y.contact_name, '') ilike ('%%' || ? || '%%')
                        or coalesce(y.contact_phone, '') ilike ('%%' || ? || '%%')
                        or coalesce(y.address_text, '') ilike ('%%' || ? || '%%')
                  )
                """, Long.class, status, status, severity, severity, q, q, q, q, q);
        return total == null ? 0L : total;
    }

    public UUID createByAdmin(AdminReliefRequestDtos.UpsertRequest request) {
        UUID id = UUID.randomUUID();
        String initStatus = normalizeCode(request.initialStatus(), "DRAFT");
        String vulnerableJson = buildVulnerableJson(request, true, null);

        jdbcTemplate.update("""
                insert into yeu_cau(
                    id, title, description, severity, status, contact_name, contact_phone, address_text,
                    lat, lng, affected_people, vulnerable_json, created_at, updated_at, is_sos
                ) values (
                    ?, ?, ?, cast(? as severity_level), cast(? as yeu_cau_status), ?, ?, ?,
                    ?, ?, ?, cast(? as jsonb), now(), now(), ?
                )
                """,
                id,
                safe(request.title()),
                safe(request.description()),
                normalizeCode(request.severity(), "MEDIUM"),
                initStatus,
                safe(request.contactName()),
                safe(request.contactPhone()),
                safe(request.addressText()),
                request.lat(),
                request.lng(),
                request.affectedPeople(),
                vulnerableJson,
                Boolean.TRUE.equals(request.urgent())
        );

        replaceNeeds(id, request.needs());
        insertAudit(id, "ADMIN_CREATE_REQUEST", null, buildAuditAfterForCreate(request, initStatus));
        return id;
    }

    public String findStatusCodeById(UUID requestId) {
        List<String> rows = jdbcTemplate.query("""
                select cast(status as text) as status_code
                from yeu_cau
                where id = ?
                """, (rs, __) -> rs.getString("status_code"), requestId);
        return rows.isEmpty() ? null : rows.get(0);
    }

    public int updateByAdmin(UUID requestId, AdminReliefRequestDtos.UpsertRequest request, String currentStatus) {
        String before = buildAuditBeforeFromCurrent(requestId);
        String vulnerableJson = buildVulnerableJson(request, true, currentStatus);
        int updated = jdbcTemplate.update("""
                update yeu_cau
                set title = ?,
                    description = ?,
                    severity = cast(? as severity_level),
                    contact_name = ?,
                    contact_phone = ?,
                    address_text = ?,
                    lat = ?,
                    lng = ?,
                    affected_people = ?,
                    vulnerable_json = cast(? as jsonb),
                    is_sos = ?,
                    updated_at = now()
                where id = ?
                """,
                safe(request.title()),
                safe(request.description()),
                normalizeCode(request.severity(), "MEDIUM"),
                safe(request.contactName()),
                safe(request.contactPhone()),
                safe(request.addressText()),
                request.lat(),
                request.lng(),
                request.affectedPeople(),
                vulnerableJson,
                Boolean.TRUE.equals(request.urgent()),
                requestId
        );
        if (updated <= 0) return 0;
        replaceNeeds(requestId, request.needs());
        String after = buildAuditAfterForUpdate(request, currentStatus);
        insertAudit(requestId, "ADMIN_EDIT_REQUEST", before, after);
        return updated;
    }

    public AdminReliefRequestDtos.DetailResponse findDetail(UUID requestId) {
        List<AdminReliefRequestDtos.DetailResponse> rows = jdbcTemplate.query("""
                select
                    y.id,
                    y.title,
                    y.description,
                    coalesce(y.vulnerable_json->>'sourceChannel', 'MANUAL') as source_channel,
                    coalesce(u.full_name, y.contact_name, 'Người gửi') as requester_name,
                    coalesce(y.contact_phone, '') as contact_phone,
                    coalesce(u.email::text, y.vulnerable_json->>'contactEmail', '') as contact_email,
                    coalesce(y.vulnerable_json->>'contactAddress', '') as contact_address,
                    coalesce(y.vulnerable_json->>'contactNote', '') as contact_note,
                    coalesce(y.address_text, '') as address_text,
                    cast(y.severity as text) as severity,
                    cast(y.status as text) as status,
                    y.created_at,
                    y.updated_at,
                    coalesce(y.affected_people, 0) as affected_people,
                    (select (tt.result_json->>'so_ho_anh_huong')::int
                         from tien_tram tt where tt.yeu_cau_id = y.id order by tt.created_at desc limit 1)
                    as households,
                    y.lat,
                    y.lng,
                    cast(y.support_status as text) as support_status,
                    y.support_status_updated_at,
                    y.is_sos,
                    y.normalized_address,
                    y.location_hash,
                    y.duplicate_of_id,
                    y.vulnerable_json::text as vulnerable_json_text,
                    coalesce((y.vulnerable_json->>'senderType'), 'individual') as sender_type
                from yeu_cau y
                left join users u on u.id = y.requester_user_id
                where y.id = ?
                """, (rs, __) -> {
            UUID id = rs.getObject("id", UUID.class);
            String vulnerableText = rs.getString("vulnerable_json_text");
            String displayLevel = jsonTextField(vulnerableText, "displayLevel");
            String incidentType = jsonTextField(vulnerableText, "incidentType");
            String locationNote = jsonTextField(vulnerableText, "locationNote");
            String deadline = jsonTextField(vulnerableText, "deadline");
            List<String> vulnerableGroups = parseJsonStringArray(vulnerableText, "vulnerableGroups");
            UUID dupOf = rs.getObject("duplicate_of_id", UUID.class);
            String locHash = rs.getString("location_hash");
            String dupRisk = computeDuplicateRisk(dupOf, id, locHash);
            return new AdminReliefRequestDtos.DetailResponse(
                    id,
                    codeFromId(id),
                    rs.getString("title"),
                    rs.getString("description"),
                    rs.getString("source_channel"),
                    rs.getString("requester_name"),
                    rs.getString("contact_phone"),
                    rs.getString("contact_email"),
                    rs.getString("contact_address"),
                    rs.getString("contact_note"),
                    rs.getString("sender_type"),
                    rs.getString("address_text"),
                    rs.getObject("affected_people", Integer.class),
                    rs.getObject("households", Integer.class),
                    rs.getBigDecimal("lat"),
                    rs.getBigDecimal("lng"),
                    rs.getString("severity"),
                    rs.getString("status"),
                    rs.getString("support_status"),
                    rs.getObject("support_status_updated_at", java.time.OffsetDateTime.class),
                    rs.getBoolean("is_sos"),
                    rs.getString("normalized_address"),
                    locHash,
                    dupRisk,
                    dupOf,
                    displayLevel,
                    incidentType,
                    locationNote,
                    deadline,
                    vulnerableGroups,
                    rs.getObject("created_at", java.time.OffsetDateTime.class),
                    rs.getObject("updated_at", java.time.OffsetDateTime.class),
                    List.of(),
                    List.of(),
                    List.of(),
                    List.of(),
                    null,
                    null
            );
        }, requestId);

        if (rows.isEmpty()) {
            return null;
        }
        AdminReliefRequestDtos.DetailResponse base = rows.get(0);
        List<AdminReliefRequestDtos.NeedItemResponse> needs = jdbcTemplate.query("""
                select n.id,
                       cast(n.kind as text) as kind,
                       coalesce(v.name, nullif(n.ten_tu_do, ''), 'Nhu cầu') as name,
                       coalesce(nullif(n.unit, ''), v.unit_default, '') as unit,
                       n.qty,
                       n.amount,
                       coalesce(n.note, '') as note
                from yeu_cau_nhu_cau n
                left join vat_pham v on v.id = n.vat_pham_id
                where n.yeu_cau_id = ?
                order by n.kind, name
                """, (rs, __) -> new AdminReliefRequestDtos.NeedItemResponse(
                rs.getObject("id", UUID.class),
                rs.getString("kind"),
                rs.getString("name"),
                rs.getString("unit"),
                rs.getBigDecimal("qty"),
                rs.getBigDecimal("amount"),
                rs.getString("note")
        ), requestId);

        List<AdminReliefRequestDtos.EvidenceItemResponse> evidence = jdbcTemplate.query("""
                select a.id, a.file_url, coalesce(a.mime_type, '') as mime_type,
                       a.file_size, a.created_at,
                       coalesce(u.full_name, '') as uploaded_by
                from entity_attachment ea
                join attachment a on a.id = ea.attachment_id
                left join users u on u.id = a.uploader_user_id
                where ea.entity_type = 'yeu_cau' and ea.entity_id = ?
                order by ea.created_at desc
                """, (rs, __) -> new AdminReliefRequestDtos.EvidenceItemResponse(
                rs.getObject("id", UUID.class),
                rs.getString("file_url"),
                rs.getString("mime_type"),
                fileNameFromUrl(rs.getString("file_url")),
                rs.getObject("file_size", Long.class),
                rs.getString("uploaded_by"),
                rs.getObject("created_at", java.time.OffsetDateTime.class)
        ), requestId);
        if (evidence.isEmpty()) {
            evidence = fallbackEvidenceFromMeta(base);
        }

        List<AdminReliefRequestDtos.AuditLogItemResponse> audit = jdbcTemplate.query("""
                select action, at_time, before_json::text as before_json, after_json::text as after_json
                from audit_log
                where entity_type = 'yeu_cau' and entity_id = ?
                order by at_time desc
                limit 200
                """, (rs, __) -> formatAuditRow(
                rs.getObject("at_time", java.time.OffsetDateTime.class),
                rs.getString("action"),
                rs.getString("before_json"),
                rs.getString("after_json")
        ), requestId);

        List<AdminReliefRequestDtos.DuplicateCandidateResponse> candidates = queryDuplicateCandidates(requestId, base.locationHash());

        AdminReliefRequestDtos.VerificationSnapshotResponse verification = loadVerification(requestId);
        AdminReliefRequestDtos.LinkedCampaignResponse linked = loadLinkedCampaign(requestId);

        return new AdminReliefRequestDtos.DetailResponse(
                base.id(),
                base.code(),
                base.title(),
                base.description(),
                base.sourceChannel(),
                base.requesterName(),
                base.contactPhone(),
                base.contactEmail(),
                base.contactAddress(),
                base.contactNote(),
                base.senderType(),
                base.addressText(),
                base.affectedPeople(),
                base.households(),
                base.lat(),
                base.lng(),
                base.severity(),
                base.status(),
                base.supportStatus(),
                base.supportStatusUpdatedAt(),
                base.isSos(),
                base.normalizedAddress(),
                base.locationHash(),
                base.duplicateRisk(),
                base.duplicateOfId(),
                base.displayLevel(),
                base.incidentType(),
                base.locationNote(),
                base.deadline(),
                base.vulnerableGroups(),
                base.createdAt(),
                base.updatedAt(),
                needs,
                evidence,
                audit,
                candidates,
                verification,
                linked
        );
    }

    private List<AdminReliefRequestDtos.DuplicateCandidateResponse> queryDuplicateCandidates(UUID requestId, String locationHash) {
        if (locationHash == null || locationHash.isBlank()) {
            return List.of();
        }
        return jdbcTemplate.query("""
                select y.id, y.title, coalesce(y.address_text, '') as address_text
                from yeu_cau y
                where y.location_hash = ?
                  and y.id <> ?
                order by y.updated_at desc
                limit 5
                """, (rs, __) -> new AdminReliefRequestDtos.DuplicateCandidateResponse(
                rs.getObject("id", UUID.class),
                codeFromId(rs.getObject("id", UUID.class)),
                rs.getString("title"),
                rs.getString("address_text"),
                88
        ), locationHash, requestId);
    }

    private AdminReliefRequestDtos.VerificationSnapshotResponse loadVerification(UUID requestId) {
        List<AdminReliefRequestDtos.VerificationSnapshotResponse> rows = jdbcTemplate.query("""
                select tt.id, tt.assigned_user_id, tt.authority_contact, tt.result_json::text as result_json, tt.status,
                       coalesce(u.full_name, '') as assignee_name
                from tien_tram tt
                left join users u on u.id = tt.assigned_user_id
                where tt.yeu_cau_id = ?
                order by tt.created_at desc
                limit 1
                """, (rs, __) -> {
            String resultJson = rs.getString("result_json");
            String note = jsonTextField(resultJson, "ghi_chu");
            if (note == null || note.isBlank()) {
                note = jsonTextField(resultJson, "verifyNote");
            }
            String adminStatus = jsonTextField(resultJson, "adminVerifyStatus");
            String mapped = mapTienTramToVerifyUi(rs.getString("status"), adminStatus);
            UUID assignee = rs.getObject("assigned_user_id", UUID.class);
            String assigneeDisplay = rs.getString("assignee_name");
            if (assigneeDisplay == null || assigneeDisplay.isBlank()) {
                assigneeDisplay = assignee == null ? "" : assignee.toString().substring(0, 8);
            }
            return new AdminReliefRequestDtos.VerificationSnapshotResponse(
                    rs.getObject("id", UUID.class),
                    assignee,
                    assigneeDisplay,
                    rs.getString("authority_contact"),
                    mapped,
                    note == null ? "" : note,
                    jsonTextField(resultJson, "dueAt"),
                    jsonTextField(resultJson, "priority"),
                    jsonTextField(resultJson, "assignmentNote"),
                    jsonTextField(resultJson, "safetyNote"),
                    parseJsonStringArray(resultJson, "requiredEvidence"),
                    jsonTextField(resultJson, "recommendation"),
                    jsonTextField(resultJson, "volunteerReportSubmittedAt"),
                    jsonIntegerField(resultJson, "checklistDone"),
                    jsonIntegerField(resultJson, "checklistTotal"),
                    parseVolunteerChecklist(resultJson),
                    preferJsonText(resultJson, "volunteerFieldStatus", "fieldStatus", "tinh_trang_hien_truong"),
                    preferJsonText(resultJson, "volunteerPreliminaryConclusion", "preliminaryConclusion", "ket_luan_so_bo"),
                    preferJsonText(resultJson, "volunteerDeclarationMatch", "declarationMatch", "doi_chieu_khai_bao")
            );
        }, requestId);
        return rows.isEmpty() ? null : rows.get(0);
    }

    private String preferJsonText(String json, String... keys) {
        for (String k : keys) {
            String v = jsonTextField(json, k);
            if (v != null && !v.isBlank()) return v;
        }
        return "";
    }

    private AdminReliefRequestDtos.LinkedCampaignResponse loadLinkedCampaign(UUID requestId) {
        List<AdminReliefRequestDtos.LinkedCampaignResponse> rows = jdbcTemplate.query("""
                select id, name, coalesce(public_slug, '') as public_slug
                from chien_dich
                where yeu_cau_id = ?
                order by created_at desc
                limit 1
                """, (rs, __) -> new AdminReliefRequestDtos.LinkedCampaignResponse(
                rs.getObject("id", UUID.class),
                rs.getString("name"),
                rs.getString("public_slug")
        ), requestId);
        return rows.isEmpty() ? null : rows.get(0);
    }

    private static String mapTienTramToVerifyUi(String dbStatus, String adminVerifyStatus) {
        if (adminVerifyStatus != null && !adminVerifyStatus.isBlank()) {
            return adminVerifyStatus;
        }
        if (dbStatus == null) {
            return "NOT_STARTED";
        }
        return switch (dbStatus.toUpperCase()) {
            case "ASSIGNED" -> "ASSIGNED";
            case "SUBMITTED" -> "SUBMITTED";
            case "NEED_MORE_INFO" -> "WAITING_MORE_INFO";
            case "VERIFIED" -> "VERIFIED";
            case "REJECTED" -> "REJECTED";
            default -> "IN_FIELD";
        };
    }

    private AdminReliefRequestDtos.AuditLogItemResponse formatAuditRow(
            java.time.OffsetDateTime atTime,
            String action,
            String beforeJson,
            String afterJson
    ) {
        String title = action == null ? "Sự kiện" : action;
        String note = "";
        try {
            JsonNode after = objectMapper.readTree(afterJson == null || afterJson.isBlank() ? "{}" : afterJson);
            if ("USER_EDIT_REQUEST".equalsIgnoreCase(String.valueOf(action))) {
                title = "Người dùng cập nhật hồ sơ";
                String mode = after.path("editMode").asText("");
                boolean afterIntake = after.path("editedAfterAdminIntake").asBoolean(false);
                String changedFields = after.path("changedFields").isArray()
                        ? String.join(", ", toTextList(after.path("changedFields")))
                        : "";
                note = "Chế độ: " + (mode.isBlank() ? "FULL" : mode)
                        + (changedFields.isBlank() ? "" : " | Trường đổi: " + changedFields)
                        + " | " + (afterIntake ? "Sửa sau khi admin tiếp nhận" : "Sửa trước khi admin tiếp nhận");
            } else if ("ADMIN_REVIEW_REQUIRED_AFTER_USER_EDIT".equalsIgnoreCase(String.valueOf(action))) {
                title = "Thông báo hàng chờ";
                note = "Hồ sơ vừa được người dùng cập nhật trong hàng chờ, cần admin xem lại phiên bản mới nhất.";
            } else if ("USER_SUPPLEMENT_DURING_VERIFICATION".equalsIgnoreCase(String.valueOf(action))) {
                title = "Người dùng bổ sung khi đang xác minh";
                note = "Yêu cầu đang xác minh, hệ thống chỉ nhận bổ sung thông tin.";
            } else if ("ADMIN_CREATE_REQUEST".equalsIgnoreCase(String.valueOf(action))) {
                title = "Admin tạo hồ sơ";
                note = "Hồ sơ được tạo từ kênh tiếp nhận và đưa vào luồng xử lý.";
            } else if ("ADMIN_EDIT_REQUEST".equalsIgnoreCase(String.valueOf(action))) {
                title = "Admin chỉnh sửa dữ liệu gốc";
                note = "Admin đã chuẩn hóa/cập nhật dữ liệu hồ sơ và lưu lý do chỉnh sửa.";
            } else if (after.has("status")) {
                note = "Trạng thái: " + after.get("status").asText();
            } else {
                note = afterJson == null ? "" : afterJson;
            }
        } catch (Exception e) {
            note = afterJson == null ? "" : afterJson;
        }
        return new AdminReliefRequestDtos.AuditLogItemResponse(atTime, action, title, note);
    }

    private List<String> toTextList(JsonNode arrayNode) {
        List<String> out = new java.util.ArrayList<>();
        if (arrayNode == null || !arrayNode.isArray()) return out;
        arrayNode.forEach(item -> out.add(item.asText("")));
        return out;
    }

    private String jsonTextField(String json, String field) {
        if (json == null || json.isBlank()) {
            return "";
        }
        try {
            JsonNode n = objectMapper.readTree(json);
            if (n.has(field) && !n.get(field).isNull()) {
                return n.get(field).asText("");
            }
        } catch (Exception ignored) {
        }
        return "";
    }

    private Integer jsonIntegerField(String json, String field) {
        if (json == null || json.isBlank()) {
            return null;
        }
        try {
            JsonNode n = objectMapper.readTree(json);
            if (!n.has(field) || n.get(field).isNull()) {
                return null;
            }
            JsonNode v = n.get(field);
            if (v.isInt() || v.isLong()) {
                return v.asInt();
            }
            if (v.isTextual()) {
                String t = v.asText();
                if (t.isBlank()) return null;
                return Integer.parseInt(t.trim());
            }
        } catch (Exception ignored) {
        }
        return null;
    }

    private List<AdminReliefRequestDtos.VolunteerChecklistItemSnapshot> parseVolunteerChecklist(String resultJson) {
        if (resultJson == null || resultJson.isBlank()) {
            return List.of();
        }
        try {
            JsonNode root = objectMapper.readTree(resultJson);
            JsonNode arr = root.path("volunteerChecklist");
            if (!arr.isArray()) {
                return List.of();
            }
            List<AdminReliefRequestDtos.VolunteerChecklistItemSnapshot> out = new ArrayList<>();
            for (JsonNode item : arr) {
                String code = item.path("code").asText("");
                Boolean done = null;
                if (item.has("done") && !item.get("done").isNull()) {
                    done = item.get("done").asBoolean();
                }
                out.add(new AdminReliefRequestDtos.VolunteerChecklistItemSnapshot(code, done));
            }
            return out;
        } catch (Exception ignored) {
            return List.of();
        }
    }

    private static String fileNameFromUrl(String url) {
        if (url == null || url.isBlank()) {
            return "";
        }
        int slash = url.lastIndexOf('/');
        return slash >= 0 ? url.substring(slash + 1) : url;
    }

    private String computeDuplicateRisk(UUID duplicateOfId, UUID selfId, String locationHash) {
        if (duplicateOfId != null) {
            return "HIGH";
        }
        if (locationHash == null || locationHash.isBlank()) {
            return "LOW";
        }
        Long cnt = jdbcTemplate.queryForObject("""
                select count(*) from yeu_cau y
                where y.location_hash = ? and y.id <> ? and y.duplicate_of_id is null
                """, Long.class, locationHash, selfId);
        if (cnt != null && cnt > 0) {
            return "MEDIUM";
        }
        return "LOW";
    }

    public int updateStatus(UUID requestId, String statusCode, String rejectReason) {
        return jdbcTemplate.update("""
                update yeu_cau
                set status = cast(? as yeu_cau_status),
                    updated_at = now(),
                    verified_at = case when cast(? as yeu_cau_status) = 'VERIFIED' then now() else verified_at end,
                    vulnerable_json = case
                        when cast(? as yeu_cau_status) = 'REJECTED'
                            then jsonb_set(coalesce(vulnerable_json, '{}'::jsonb), '{rejectReason}', to_jsonb(cast(? as text)), true)
                        else coalesce(vulnerable_json, '{}'::jsonb) - 'rejectReason'
                    end
                where id = ?
                """, statusCode, statusCode, statusCode, rejectReason, requestId);
    }

    public UUID findLatestTienTramId(UUID yeuCauId) {
        List<UUID> ids = jdbcTemplate.query("""
                select id from tien_tram where yeu_cau_id = ? order by created_at desc limit 1
                """, (rs, __) -> rs.getObject("id", UUID.class), yeuCauId);
        return ids.isEmpty() ? null : ids.get(0);
    }

    public int updateTienTram(
            UUID tienTramId,
            UUID assignedUserId,
            String authorityContact,
            String verifyNote,
            String verifyStatusUi,
            String tienTramDbStatus,
            UUID assignedByAdminId,
            String assignedAtIso,
            String dueAtIso,
            String priority,
            String assignmentNote,
            String safetyNote,
            String requiredEvidenceJson
    ) {
        return jdbcTemplate.update("""
                update tien_tram
                set assigned_user_id = ?,
                    authority_contact = ?,
                    result_json = coalesce(result_json, '{}'::jsonb)
                        || jsonb_build_object(
                            'ghi_chu', to_jsonb(cast(? as text)),
                            'adminVerifyStatus', to_jsonb(cast(? as text)),
                            'assignedByAdminId', to_jsonb(cast(? as text)),
                            'assignedAt', to_jsonb(cast(? as text)),
                            'dueAt', to_jsonb(cast(? as text)),
                            'priority', to_jsonb(cast(? as text)),
                            'assignmentNote', to_jsonb(cast(? as text)),
                            'safetyNote', to_jsonb(cast(? as text)),
                            'requiredEvidence', cast(? as jsonb)
                        ),
                    status = ?
                where id = ?
                """, assignedUserId, authorityContact, verifyNote == null ? "" : verifyNote,
                verifyStatusUi == null ? "" : verifyStatusUi,
                assignedByAdminId == null ? "" : assignedByAdminId.toString(),
                assignedAtIso == null ? "" : assignedAtIso,
                dueAtIso == null ? "" : dueAtIso,
                priority == null ? "" : priority,
                assignmentNote == null ? "" : assignmentNote,
                safetyNote == null ? "" : safetyNote,
                requiredEvidenceJson == null ? "[]" : requiredEvidenceJson,
                tienTramDbStatus, tienTramId);
    }

    public int insertTienTram(
            UUID yeuCauId,
            UUID assignedUserId,
            String authorityContact,
            String verifyNote,
            String verifyStatusUi,
            String tienTramDbStatus,
            UUID assignedByAdminId,
            String assignedAtIso,
            String dueAtIso,
            String priority,
            String assignmentNote,
            String safetyNote,
            String requiredEvidenceJson
    ) {
        return jdbcTemplate.update("""
                insert into tien_tram (yeu_cau_id, assigned_user_id, authority_contact, result_json, status)
                values (?, ?, ?, jsonb_build_object(
                    'ghi_chu', to_jsonb(cast(? as text)),
                    'adminVerifyStatus', to_jsonb(cast(? as text)),
                    'assignedByAdminId', to_jsonb(cast(? as text)),
                    'assignedAt', to_jsonb(cast(? as text)),
                    'dueAt', to_jsonb(cast(? as text)),
                    'priority', to_jsonb(cast(? as text)),
                    'assignmentNote', to_jsonb(cast(? as text)),
                    'safetyNote', to_jsonb(cast(? as text)),
                    'requiredEvidence', cast(? as jsonb)
                ), ?)
                """, yeuCauId, assignedUserId, authorityContact,
                verifyNote == null ? "" : verifyNote,
                verifyStatusUi == null ? "" : verifyStatusUi,
                assignedByAdminId == null ? "" : assignedByAdminId.toString(),
                assignedAtIso == null ? "" : assignedAtIso,
                dueAtIso == null ? "" : dueAtIso,
                priority == null ? "" : priority,
                assignmentNote == null ? "" : assignmentNote,
                safetyNote == null ? "" : safetyNote,
                requiredEvidenceJson == null ? "[]" : requiredEvidenceJson,
                tienTramDbStatus);
    }

    public List<AdminReliefRequestDtos.CandidateVolunteerResponse> queryCandidateVolunteers(UUID requestId) {
        return jdbcTemplate.query("""
                with req as (
                    select y.id,
                           y.lat as req_lat,
                           y.lng as req_lng,
                           coalesce(y.address_text, '') as req_address
                    from yeu_cau y
                    where y.id = ?
                ),
                workload as (
                    select tt.assigned_user_id as user_id,
                           count(*) filter (where upper(coalesce(tt.status, '')) not in ('ADMIN_VERIFIED','ADMIN_REJECTED','CANCELLED','VERIFIED','REJECTED')) as open_count,
                           count(*) filter (
                               where upper(coalesce(tt.status, '')) not in ('ADMIN_VERIFIED','ADMIN_REJECTED','CANCELLED','VERIFIED','REJECTED')
                                 and nullif(tt.result_json->>'dueAt','') is not null
                                 and (tt.result_json->>'dueAt')::timestamptz < now()
                           ) as overdue_count
                    from tien_tram tt
                    group by tt.assigned_user_id
                )
                select u.id as user_id,
                       coalesce(u.full_name, '') as full_name,
                       coalesce(u.phone, '') as phone,
                       upper(coalesce(u.status::text, '')) as user_status,
                       upper(coalesce(vp.verified_status, 'PENDING')) as verified_status,
                       upper(coalesce(vp.available_status, 'OFFLINE')) as available_status,
                       coalesce(vp.area_note, '') as area_note,
                       coalesce(vp.skills_note, '') as skills_note,
                       coalesce(vp.area_codes::text, '[]') as area_codes_json,
                       coalesce(vp.skills_codes::text, '[]') as skills_codes_json,
                       case
                         when req.req_lat is null or req.req_lng is null then null
                         when vp.address_text is null or vp.address_text = '' then null
                         else null
                       end as distance_km,
                       coalesce(w.open_count, 0) as open_task_count,
                       coalesce(w.overdue_count, 0) as overdue_task_count
                from users u
                join user_account_role uar on uar.user_id = u.id and upper(coalesce(uar.role::text, '')) = 'VOLUNTEER'
                left join volunteer_profile vp on vp.user_id = u.id
                left join workload w on w.user_id = u.id
                cross join req
                order by
                    case when upper(coalesce(vp.available_status,'')) = 'AVAILABLE' then 0 else 1 end,
                    case when upper(coalesce(vp.verified_status,'')) = 'VERIFIED' then 0 else 1 end,
                    coalesce(w.overdue_count, 0) asc,
                    coalesce(w.open_count, 0) asc,
                    u.updated_at desc
                """,
                (rs, __) -> {
                    String available = rs.getString("available_status");
                    String verified = rs.getString("verified_status");
                    int openCount = rs.getInt("open_task_count");
                    int overdueCount = rs.getInt("overdue_task_count");
                    boolean active = "ACTIVE".equalsIgnoreCase(rs.getString("user_status"));
                    boolean selectable = active
                            && "VERIFIED".equalsIgnoreCase(verified)
                            && !"SUSPENDED".equalsIgnoreCase(available);
                    int score = 100;
                    if (!"AVAILABLE".equalsIgnoreCase(available)) score -= 25;
                    if (!"VERIFIED".equalsIgnoreCase(verified)) score -= 20;
                    score -= Math.min(20, openCount * 4);
                    score -= Math.min(20, overdueCount * 10);
                    score = Math.max(0, score);
                    String reason = selectable
                            ? "Phù hợp giao xác minh: hồ sơ hợp lệ và đang khả dụng."
                            : "Không khuyến nghị giao thêm: kiểm tra trạng thái tài khoản/khả dụng.";
                    return new AdminReliefRequestDtos.CandidateVolunteerResponse(
                            rs.getObject("user_id", UUID.class),
                            rs.getString("full_name"),
                            rs.getString("phone"),
                            verified,
                            available,
                            rs.getString("area_note"),
                            rs.getString("skills_note"),
                            parseJsonTextArray(rs.getString("area_codes_json")),
                            parseJsonTextArray(rs.getString("skills_codes_json")),
                            rs.getObject("distance_km") == null ? null : rs.getDouble("distance_km"),
                            openCount,
                            overdueCount,
                            score,
                            reason,
                            selectable
                    );
                },
                requestId
        );
    }

    public static String mapVerifyUiToTienTramStatus(String verifyStatusUi) {
        if (verifyStatusUi == null || verifyStatusUi.isBlank()) {
            return "SUBMITTED";
        }
        return switch (verifyStatusUi.toUpperCase()) {
            case "VERIFIED" -> "VERIFIED";
            case "REJECTED" -> "REJECTED";
            default -> "SUBMITTED";
        };
    }

    private String normalizeCode(String value, String fallback) {
        String normalized = value == null ? "" : value.trim().toUpperCase(Locale.ROOT);
        return normalized.isBlank() ? fallback : normalized;
    }

    private String safe(String value) {
        return value == null ? "" : value.trim();
    }

    private List<String> safeList(List<String> values) {
        return values == null ? List.of() : values;
    }

    private String buildVulnerableJson(AdminReliefRequestDtos.UpsertRequest request, boolean edited, String previousStatus) {
        var root = objectMapper.createObjectNode();
        root.put("sourceChannel", normalizeCode(request.sourceChannel(), "MANUAL"));
        root.put("senderType", normalizeCode(request.senderType(), "INDIVIDUAL").toLowerCase(Locale.ROOT));
        root.put("displayLevel", normalizeCode(request.displayLevel(), "PUBLIC").toLowerCase(Locale.ROOT));
        root.put("contactEmail", safe(request.contactEmail()));
        root.put("contactAddress", safe(request.contactAddress()));
        root.put("contactNote", safe(request.contactNote()));
        root.put("incidentType", safe(request.incidentType()));
        root.put("locationNote", safe(request.locationNote()));
        root.put("deadline", safe(request.deadline()));
        root.put("otpVerified", false);
        root.put("urgent", Boolean.TRUE.equals(request.urgent()));
        root.put("households", request.households() == null ? 0 : request.households());
        root.put("editedAfterSubmit", edited);
        root.put("editedBy", safe(request.editedBy()));
        root.put("editReasonType", safe(request.editReasonType()));
        root.put("editReasonNote", safe(request.editReasonNote()));
        root.put("editedFromStatus", previousStatus == null ? "" : previousStatus);

        var groups = root.putArray("vulnerableGroups");
        safeList(request.vulnerableGroups()).forEach(groups::add);

        var evidence = objectMapper.createObjectNode();
        var images = evidence.putArray("imageNames");
        var docs = evidence.putArray("docNames");
        if (request.evidence() != null) {
            safeList(request.evidence().imageNames()).forEach(images::add);
            safeList(request.evidence().docNames()).forEach(docs::add);
            evidence.put("note", safe(request.evidence().note()));
        } else {
            evidence.put("note", "");
        }
        root.set("evidence", evidence);
        return root.toString();
    }

    /**
     * Xóa hoàn toàn 1 yêu cầu cứu trợ và tất cả dữ liệu liên quan.
     * Các bảng có FK ON DELETE CASCADE/SET NULL được DB xử lý tự động:
     *   - yeu_cau_nhu_cau, tien_tram, yeu_cau_danh_muc, yc_beneficiary → CASCADE.
     *   - chien_dich.yeu_cau_id, yeu_cau.duplicate_of_id → SET NULL.
     * Các bảng generic (entity_type/entity_id) cần dọn thủ công.
     */
    public int deleteRequest(UUID requestId) {
        jdbcTemplate.update(
                "delete from entity_attachment where entity_type = 'yeu_cau' and entity_id = ?",
                requestId
        );
        jdbcTemplate.update(
                "delete from audit_log where entity_type = 'yeu_cau' and entity_id = ?",
                requestId
        );
        return jdbcTemplate.update("delete from yeu_cau where id = ?", requestId);
    }

    private void replaceNeeds(UUID requestId, List<AdminReliefRequestDtos.UpsertNeedRequest> needs) {
        jdbcTemplate.update("delete from yeu_cau_nhu_cau where yeu_cau_id = ?", requestId);
        if (needs == null) return;
        for (AdminReliefRequestDtos.UpsertNeedRequest need : needs) {
            jdbcTemplate.update("""
                    insert into yeu_cau_nhu_cau(id, yeu_cau_id, kind, ten_tu_do, unit, qty, amount, note)
                    values (?, ?, cast(? as need_kind), ?, ?, ?, ?, ?)
                    """,
                    UUID.randomUUID(),
                    requestId,
                    normalizeCode(need.kind(), "ITEM"),
                    safe(need.name()),
                    safe(need.unit()),
                    need.qty(),
                    need.amount(),
                    safe(need.note())
            );
        }
    }

    private void insertAudit(UUID requestId, String action, String beforeJson, String afterJson) {
        jdbcTemplate.update("""
                insert into audit_log(entity_type, entity_id, action, before_json, after_json)
                values ('yeu_cau', ?, ?, cast(? as jsonb), cast(? as jsonb))
                """,
                requestId,
                action,
                beforeJson == null || beforeJson.isBlank() ? "{}" : beforeJson,
                afterJson == null || afterJson.isBlank() ? "{}" : afterJson
        );
    }

    private String buildAuditBeforeFromCurrent(UUID requestId) {
        List<String> rows = jdbcTemplate.query("""
                select jsonb_build_object(
                    'title', coalesce(title, ''),
                    'description', coalesce(description, ''),
                    'severity', cast(severity as text),
                    'status', cast(status as text),
                    'contactName', coalesce(contact_name, ''),
                    'contactPhone', coalesce(contact_phone, ''),
                    'addressText', coalesce(address_text, ''),
                    'affectedPeople', coalesce(affected_people, 0)
                )::text as payload
                from yeu_cau where id = ?
                """, (rs, __) -> rs.getString("payload"), requestId);
        return rows.isEmpty() ? "{}" : rows.get(0);
    }

    private String buildAuditAfterForCreate(AdminReliefRequestDtos.UpsertRequest request, String initStatus) {
        var node = objectMapper.createObjectNode();
        node.put("status", initStatus);
        node.put("title", safe(request.title()));
        node.put("severity", normalizeCode(request.severity(), "MEDIUM"));
        node.put("sourceChannel", normalizeCode(request.sourceChannel(), "MANUAL"));
        node.put("needsCount", request.needs() == null ? 0 : request.needs().size());
        return node.toString();
    }

    private String buildAuditAfterForUpdate(AdminReliefRequestDtos.UpsertRequest request, String currentStatus) {
        var node = objectMapper.createObjectNode();
        node.put("status", currentStatus);
        node.put("title", safe(request.title()));
        node.put("severity", normalizeCode(request.severity(), "MEDIUM"));
        node.put("editReasonType", safe(request.editReasonType()));
        node.put("editReasonNote", safe(request.editReasonNote()));
        node.put("editedBy", safe(request.editedBy()));
        node.put("needsCount", request.needs() == null ? 0 : request.needs().size());
        return node.toString();
    }

    private List<AdminReliefRequestDtos.EvidenceItemResponse> fallbackEvidenceFromMeta(AdminReliefRequestDtos.DetailResponse base) {
        List<AdminReliefRequestDtos.EvidenceItemResponse> rows = new ArrayList<>();
        List<String> images = parseJsonStringArray(rawMetaByRequestId(base.id()), "evidence.imageNames");
        List<String> docs = parseJsonStringArray(rawMetaByRequestId(base.id()), "evidence.docNames");
        images.forEach(name -> rows.add(new AdminReliefRequestDtos.EvidenceItemResponse(null, name, "image/*", name, null, "", null)));
        docs.forEach(name -> rows.add(new AdminReliefRequestDtos.EvidenceItemResponse(null, name, "application/octet-stream", name, null, "", null)));
        return rows;
    }

    private String rawMetaByRequestId(UUID requestId) {
        List<String> rows = jdbcTemplate.query("""
                select coalesce(vulnerable_json::text, '{}') as vulnerable_json_text
                from yeu_cau where id = ?
                """, (rs, __) -> rs.getString("vulnerable_json_text"), requestId);
        return rows.isEmpty() ? "{}" : rows.get(0);
    }

    private List<String> parseJsonStringArray(String json, String fieldPath) {
        if (json == null || json.isBlank()) return List.of();
        try {
            JsonNode root = objectMapper.readTree(json);
            JsonNode node = root;
            for (String part : fieldPath.split("\\.")) {
                node = node.path(part);
            }
            if (!node.isArray()) return List.of();
            List<String> out = new ArrayList<>();
            node.forEach(item -> out.add(item.asText("")));
            return out;
        } catch (Exception ignored) {
            return List.of();
        }
    }

    private String codeFromId(UUID id) {
        String compact = id.toString().replace("-", "").toUpperCase();
        return "YC-" + compact.substring(0, 8);
    }
}
