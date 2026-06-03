package com.example.cuutro_backend.repositories.volunteer;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Timestamp;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import com.example.cuutro_backend.dtos.volunteer.verification.VolunteerVerificationDtos;
import com.fasterxml.jackson.databind.ObjectMapper;

import lombok.RequiredArgsConstructor;

@Repository
@RequiredArgsConstructor
public class VolunteerVerificationJdbcRepository {
    private final JdbcTemplate jdbcTemplate;
    private final ObjectMapper objectMapper;

    public List<VolunteerVerificationDtos.ListItemResponse> findAssignedList(UUID volunteerId, String q, int page, int size) {
        return jdbcTemplate.query("""
                select y.id as request_id, y.title, cast(y.severity as text) as severity, cast(y.status as text) as status,
                       coalesce(y.address_text, '') as address_text, coalesce(y.contact_name, '') as contact_name,
                       coalesce(y.contact_phone, '') as contact_phone, coalesce(y.affected_people, 0) as affected_people,
                       cast(y.vulnerable_json->>'incidentType' as text) as incident_type,
                       cast(y.vulnerable_json->>'contactEmail' as text) as contact_email,
                       cast(y.vulnerable_json->>'senderType' as text) as sender_type,
                       tt.authority_contact, cast(tt.result_json->>'ghi_chu' as text) as verify_note,
                       cast(tt.result_json->>'adminVerifyStatus' as text) as verify_status,
                       cast(tt.result_json->>'recommendation' as text) as recommendation,
                       cast(tt.result_json->>'confidencePercent' as int) as confidence_percent,
                       cast(tt.result_json->>'so_ho_anh_huong' as int) as households,
                       y.created_at,
                       tt.created_at as assigned_at,
                       coalesce(
                               case when nullif(btrim(tt.result_json->>'dueAt'), '') is not null
                                   then (tt.result_json->>'dueAt')::timestamptz end,
                               case when nullif(btrim(y.vulnerable_json->>'deadline'), '') is not null
                                   then (y.vulnerable_json->>'deadline')::timestamptz end
                       ) as list_deadline,
                       nullif(btrim(tt.result_json->>'volunteerReportSubmittedAt'), '') as volunteer_report_submitted_at
                from tien_tram tt
                join yeu_cau y on y.id = tt.yeu_cau_id
                where tt.assigned_user_id = ?
                  and not exists (select 1 from chien_dich cd where cd.yeu_cau_id = y.id)
                  and (? = '' or y.title ilike ('%%' || ? || '%%') or y.address_text ilike ('%%' || ? || '%%'))
                order by y.created_at desc
                limit ? offset ?
                """,
                (rs, __) -> new VolunteerVerificationDtos.ListItemResponse(
                        rs.getObject("request_id", UUID.class),
                        codeFromId(rs.getObject("request_id", UUID.class)),
                        rs.getString("title"),
                        rs.getString("severity"),
                        rs.getString("status"),
                        nvl(rs.getString("incident_type")),
                        inferArea(nvl(rs.getString("address_text"))),
                        nvl(rs.getString("address_text")),
                        nvl(rs.getString("contact_name")),
                        nvl(rs.getString("contact_phone")),
                        rs.getInt("affected_people"),
                        rs.getObject("households") == null ? 0 : rs.getInt("households"),
                        readOdt(rs, "list_deadline"),
                        rs.getObject("confidence_percent") == null ? 0 : rs.getInt("confidence_percent"),
                        readOdt(rs, "assigned_at"),
                        nvl(rs.getString("volunteer_report_submitted_at"))
                ),
                volunteerId, q, q, q, size, page * size
        );
    }

    public long countAssignedList(UUID volunteerId, String q) {
        Long total = jdbcTemplate.queryForObject("""
                select count(*)
                from tien_tram tt
                join yeu_cau y on y.id = tt.yeu_cau_id
                where tt.assigned_user_id = ?
                  and not exists (select 1 from chien_dich cd where cd.yeu_cau_id = y.id)
                  and (? = '' or y.title ilike ('%%' || ? || '%%') or y.address_text ilike ('%%' || ? || '%%'))
                """, Long.class, volunteerId, q, q, q);
        return total == null ? 0L : total;
    }

    public Map<String, Object> findDetailRow(UUID volunteerId, UUID requestId) {
        List<Map<String, Object>> rows = jdbcTemplate.queryForList("""
                select y.id as request_id, y.title, y.description, cast(y.severity as text) as severity, cast(y.status as text) as status,
                       y.contact_name, y.contact_phone, y.address_text, y.affected_people,
                       cast(y.vulnerable_json->>'incidentType' as text) as incident_type,
                       cast(y.vulnerable_json->>'contactEmail' as text) as contact_email,
                       cast(y.vulnerable_json->>'senderType' as text) as sender_type,
                       cast(tt.result_json->>'ghi_chu' as text) as verify_note,
                       cast(tt.result_json->>'adminVerifyStatus' as text) as verify_status,
                       cast(tt.result_json->>'recommendation' as text) as recommendation,
                       cast(tt.result_json->>'confidencePercent' as int) as confidence_percent,
                       cast(tt.result_json->>'so_ho_anh_huong' as int) as households,
                       tt.authority_contact,
                       tt.created_at as assigned_at,
                       coalesce(
                               case when nullif(btrim(tt.result_json->>'dueAt'), '') is not null
                                   then (tt.result_json->>'dueAt')::timestamptz end,
                               case when nullif(btrim(y.vulnerable_json->>'deadline'), '') is not null
                                   then (y.vulnerable_json->>'deadline')::timestamptz end
                       ) as due_at,
                       nullif(btrim(tt.result_json->>'volunteerReportSubmittedAt'), '') as volunteer_report_submitted_at,
                       coalesce(tt.result_json->'volunteerChecklist', '[]'::jsonb)::text as volunteer_checklist_json
                from tien_tram tt
                join yeu_cau y on y.id = tt.yeu_cau_id
                where tt.assigned_user_id = ? and y.id = ?
                order by tt.created_at desc
                limit 1
                """, volunteerId, requestId);
        return rows.isEmpty() ? null : rows.get(0);
    }

    public List<VolunteerVerificationDtos.NeedItemResponse> findNeeds(UUID requestId) {
        return jdbcTemplate.query("""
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
                """, (rs, __) -> new VolunteerVerificationDtos.NeedItemResponse(
                rs.getObject("id", UUID.class), rs.getString("kind"), rs.getString("name"), rs.getString("unit"),
                rs.getBigDecimal("qty") == null ? "" : rs.getBigDecimal("qty").stripTrailingZeros().toPlainString(),
                rs.getBigDecimal("amount") == null ? "" : rs.getBigDecimal("amount").stripTrailingZeros().toPlainString(),
                rs.getString("note")
        ), requestId);
    }

    public List<VolunteerVerificationDtos.EvidenceItemResponse> findEvidence(UUID requestId, UUID volunteerId) {
        return jdbcTemplate.query("""
                select a.id, a.file_url, coalesce(a.mime_type, '') as mime_type, a.file_size,
                       (a.uploader_user_id = ?) as uploaded_by_volunteer,
                       ea.created_at as uploaded_at
                from entity_attachment ea join attachment a on a.id = ea.attachment_id
                where ea.entity_type = 'yeu_cau' and ea.entity_id = ?
                order by ea.created_at desc
                """, (rs, __) -> new VolunteerVerificationDtos.EvidenceItemResponse(
                rs.getObject("id", UUID.class),
                rs.getString("file_url"),
                fileNameFromUrl(rs.getString("file_url")),
                rs.getString("mime_type"),
                rs.getObject("file_size") == null ? null : rs.getLong("file_size"),
                rs.getObject("uploaded_by_volunteer") == null ? null : rs.getBoolean("uploaded_by_volunteer"),
                rs.getObject("uploaded_at") == null ? null : rs.getObject("uploaded_at", OffsetDateTime.class)
        ), volunteerId, requestId);
    }

    public UUID insertAttachmentAndLinkToRequest(UUID requestId, UUID uploaderUserId, String fileUrl, String mimeType, Long fileSize) {
        UUID attachmentId = jdbcTemplate.queryForObject("""
                insert into attachment(id, uploader_user_id, file_url, mime_type, file_size, is_public)
                values (gen_random_uuid(), ?, ?, ?, ?, true)
                returning id
                """, UUID.class, uploaderUserId, fileUrl, mimeType, fileSize);
        jdbcTemplate.update("""
                insert into entity_attachment(id, entity_type, entity_id, attachment_id)
                values (gen_random_uuid(), 'yeu_cau', ?, ?)
                """, requestId, attachmentId);
        return attachmentId;
    }

    public List<VolunteerVerificationDtos.AuditItemResponse> findAudit(UUID requestId) {
        return jdbcTemplate.query("""
                select at_time, action, coalesce(after_json::text,'{}') as after_json
                from audit_log where entity_type = 'yeu_cau' and entity_id = ?
                order by at_time desc limit 30
                """, (rs, __) -> new VolunteerVerificationDtos.AuditItemResponse(
                rs.getObject("at_time", OffsetDateTime.class), rs.getString("action"), rs.getString("after_json")
        ), requestId);
    }

    public int updateVolunteerDraft(
            UUID volunteerId,
            UUID requestId,
            String verifyNote,
            String recommendation,
            List<VolunteerVerificationDtos.VolunteerChecklistItemDto> checklist
    ) {
        List<VolunteerVerificationDtos.VolunteerChecklistItemDto> safe = checklist == null ? List.of() : checklist;
        String checklistJson = checklistToJson(safe);
        int done = checklistDoneCount(safe);
        int total = safe.size();
        return jdbcTemplate.update("""
                update tien_tram
                set result_json = coalesce(result_json, '{}'::jsonb)
                                 || jsonb_build_object(
                                   'ghi_chu', to_jsonb(cast(? as text)),
                                   'recommendation', to_jsonb(cast(? as text)),
                                   'volunteerChecklist', cast(? as jsonb),
                                   'checklistDone', to_jsonb(cast(? as int)),
                                   'checklistTotal', to_jsonb(cast(? as int))
                                 ),
                    status = case when status = 'SUBMITTED' then 'SUBMITTED' else status end
                where yeu_cau_id = ? and assigned_user_id = ?
                """, nvl(verifyNote), nvl(recommendation), checklistJson, done, total, requestId, volunteerId);
    }

    /** Ghi nhận thời điểm gửi báo cáo (admin đọc volunteerReportSubmittedAt). */
    public int submitVolunteerReport(
            UUID volunteerId,
            UUID requestId,
            String verifyNote,
            String recommendation,
            List<VolunteerVerificationDtos.VolunteerChecklistItemDto> checklist
    ) {
        String submittedAt = java.time.OffsetDateTime.now().toString();
        List<VolunteerVerificationDtos.VolunteerChecklistItemDto> safe = checklist == null ? List.of() : checklist;
        String checklistJson = checklistToJson(safe);
        int done = checklistDoneCount(safe);
        int total = safe.size();
        return jdbcTemplate.update("""
                update tien_tram
                set result_json = coalesce(result_json, '{}'::jsonb)
                                 || jsonb_build_object(
                                    'ghi_chu', to_jsonb(cast(? as text)),
                                    'recommendation', to_jsonb(cast(? as text)),
                                    'volunteerReportSubmittedAt', to_jsonb(cast(? as text)),
                                    'volunteerChecklist', cast(? as jsonb),
                                    'checklistDone', to_jsonb(cast(? as int)),
                                    'checklistTotal', to_jsonb(cast(? as int))
                                 ),
                    status = case when status = 'SUBMITTED' then 'SUBMITTED' else status end
                where yeu_cau_id = ? and assigned_user_id = ?
                """, nvl(verifyNote), nvl(recommendation), submittedAt, checklistJson, done, total, requestId, volunteerId);
    }

    public int updateVolunteerAction(UUID volunteerId, UUID requestId, String verifyStatus, String note) {
        return jdbcTemplate.update("""
                update tien_tram
                set result_json = coalesce(result_json, '{}'::jsonb)
                                 || jsonb_build_object('adminVerifyStatus', to_jsonb(cast(? as text)), 'ghi_chu', to_jsonb(cast(? as text))),
                    status = case when ? in ('VERIFIED','REJECTED') then ? else status end
                where yeu_cau_id = ? and assigned_user_id = ?
                """, verifyStatus, nvl(note), verifyStatus, verifyStatus, requestId, volunteerId);
    }

    private static String nvl(String v) {
        return v == null ? "" : v;
    }

    private String checklistToJson(List<VolunteerVerificationDtos.VolunteerChecklistItemDto> checklist) {
        try {
            List<Map<String, Object>> rows = new ArrayList<>();
            for (VolunteerVerificationDtos.VolunteerChecklistItemDto x : checklist) {
                Map<String, Object> m = new LinkedHashMap<>();
                m.put("code", x.code() == null ? "" : x.code());
                m.put("done", x.done());
                rows.add(m);
            }
            return objectMapper.writeValueAsString(rows);
        } catch (Exception ex) {
            return "[]";
        }
    }

    private static int checklistDoneCount(List<VolunteerVerificationDtos.VolunteerChecklistItemDto> checklist) {
        return (int) checklist.stream().filter(x -> Boolean.TRUE.equals(x.done())).count();
    }

    private static String codeFromId(UUID id) {
        String compact = id.toString().replace("-", "").toUpperCase();
        return "YC-" + compact.substring(0, 8);
    }

    private static String fileNameFromUrl(String url) {
        if (url == null || url.isBlank()) return "";
        int slash = url.lastIndexOf('/');
        return slash >= 0 ? url.substring(slash + 1) : url;
    }

    private static String inferArea(String address) {
        String text = address.toLowerCase(Locale.ROOT);
        if (text.contains("huế")) return "Huế";
        if (text.contains("quảng trị")) return "Quảng Trị";
        if (text.contains("quảng nam")) return "Quảng Nam";
        if (text.contains("phú yên")) return "Phú Yên";
        return "Khác";
    }

    private static OffsetDateTime readOdt(ResultSet rs, String column) throws SQLException {
        Timestamp ts = rs.getTimestamp(column);
        if (ts == null || rs.wasNull()) {
            return null;
        }
        return ts.toInstant().atZone(ZoneId.systemDefault()).toOffsetDateTime();
    }
}

