package com.example.cuutro_backend.repositories;

import java.util.List;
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

    public AdminReliefRequestDtos.DetailResponse findDetail(UUID requestId) {
        List<AdminReliefRequestDtos.DetailResponse> rows = jdbcTemplate.query("""
                select
                    y.id,
                    y.title,
                    y.description,
                    coalesce(u.full_name, y.contact_name, 'Người gửi') as requester_name,
                    coalesce(y.contact_phone, '') as contact_phone,
                    coalesce(u.email::text, y.vulnerable_json->>'contactEmail', '') as contact_email,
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
            UUID dupOf = rs.getObject("duplicate_of_id", UUID.class);
            String locHash = rs.getString("location_hash");
            String dupRisk = computeDuplicateRisk(dupOf, id, locHash);
            return new AdminReliefRequestDtos.DetailResponse(
                    id,
                    codeFromId(id),
                    rs.getString("title"),
                    rs.getString("description"),
                    rs.getString("requester_name"),
                    rs.getString("contact_phone"),
                    rs.getString("contact_email"),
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
                select id, cast(kind as text) as kind, coalesce(ten_tu_do, '') as name, coalesce(unit, '') as unit,
                       qty, amount, coalesce(note, '') as note
                from yeu_cau_nhu_cau
                where yeu_cau_id = ?
                order by kind, ten_tu_do nulls last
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
                select a.id, a.file_url, coalesce(a.mime_type, '') as mime_type
                from entity_attachment ea
                join attachment a on a.id = ea.attachment_id
                where ea.entity_type = 'yeu_cau' and ea.entity_id = ?
                order by ea.created_at desc
                """, (rs, __) -> new AdminReliefRequestDtos.EvidenceItemResponse(
                rs.getObject("id", UUID.class),
                rs.getString("file_url"),
                rs.getString("mime_type"),
                fileNameFromUrl(rs.getString("file_url"))
        ), requestId);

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
                base.requesterName(),
                base.contactPhone(),
                base.contactEmail(),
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
                    note == null ? "" : note
            );
        }, requestId);
        return rows.isEmpty() ? null : rows.get(0);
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
            if (after.has("status")) {
                note = "Trạng thái: " + after.get("status").asText();
            } else {
                note = afterJson == null ? "" : afterJson;
            }
        } catch (Exception e) {
            note = afterJson == null ? "" : afterJson;
        }
        return new AdminReliefRequestDtos.AuditLogItemResponse(atTime, action, title, note);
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
            String tienTramDbStatus
    ) {
        return jdbcTemplate.update("""
                update tien_tram
                set assigned_user_id = ?,
                    authority_contact = ?,
                    result_json = coalesce(result_json, '{}'::jsonb)
                        || jsonb_build_object(
                            'ghi_chu', to_jsonb(cast(? as text)),
                            'adminVerifyStatus', to_jsonb(cast(? as text))
                        ),
                    status = ?
                where id = ?
                """, assignedUserId, authorityContact, verifyNote == null ? "" : verifyNote,
                verifyStatusUi == null ? "" : verifyStatusUi, tienTramDbStatus, tienTramId);
    }

    public int insertTienTram(
            UUID yeuCauId,
            UUID assignedUserId,
            String authorityContact,
            String verifyNote,
            String verifyStatusUi,
            String tienTramDbStatus
    ) {
        return jdbcTemplate.update("""
                insert into tien_tram (yeu_cau_id, assigned_user_id, authority_contact, result_json, status)
                values (?, ?, ?, jsonb_build_object(
                    'ghi_chu', to_jsonb(cast(? as text)),
                    'adminVerifyStatus', to_jsonb(cast(? as text))
                ), ?)
                """, yeuCauId, assignedUserId, authorityContact,
                verifyNote == null ? "" : verifyNote,
                verifyStatusUi == null ? "" : verifyStatusUi,
                tienTramDbStatus);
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

    private String codeFromId(UUID id) {
        String compact = id.toString().replace("-", "").toUpperCase();
        return "YC-" + compact.substring(0, 8);
    }
}
