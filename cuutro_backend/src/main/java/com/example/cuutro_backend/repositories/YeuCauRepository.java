package com.example.cuutro_backend.repositories;

import java.math.BigDecimal;
import java.sql.Timestamp;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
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

    private final JdbcTemplate jdbcTemplate;
    private final ObjectMapper objectMapper;

    public UUID create(UUID requesterUserId, CreateReliefRequestRequest request) {
        UUID requestId = UUID.randomUUID();
        String vulnerableJson = serializeVulnerableJson(request);

        jdbcTemplate.update("""
                insert into yeu_cau(
                    id, requester_user_id, created_by_user_id, title, description, severity,
                    contact_name, contact_phone, address_text, lat, lng, affected_people,
                    vulnerable_json, is_sos
                ) values (?, ?, ?, ?, ?, ?::severity_level, ?, ?, ?, ?, ?, ?, ?::jsonb, ?)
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
                request.urgent()
        );

        for (CreateReliefRequestRequest.NeedPayload need : request.needs()) {
            jdbcTemplate.update("""
                    insert into yeu_cau_nhu_cau(id, yeu_cau_id, kind, ten_tu_do, unit, qty, amount, note)
                    values (?, ?, ?::need_kind, ?, ?, ?, ?, ?)
                    """,
                    UUID.randomUUID(),
                    requestId,
                    need.kind(),
                    need.name(),
                    need.unit(),
                    need.qty(),
                    need.amount(),
                    need.note()
            );
        }
        return requestId;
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
                           affected_people, lat, lng
                    from yeu_cau
                    where %s
                    """.formatted(conditionSql), args);
        } catch (EmptyResultDataAccessException ex) {
            return null;
        }

        List<ReliefRequestResponse.NeedSummary> needs = jdbcTemplate.query("""
                select id, kind::text as kind, coalesce(ten_tu_do, '') as name, unit, qty, amount, note
                from yeu_cau_nhu_cau
                where yeu_cau_id = ?
                order by kind, ten_tu_do nulls last
                """, (rs, __) -> new ReliefRequestResponse.NeedSummary(
                rs.getObject("id", UUID.class),
                rs.getString("kind"),
                rs.getString("name"),
                rs.getString("unit"),
                decimalText(rs.getBigDecimal("qty")),
                decimalText(rs.getBigDecimal("amount")),
                rs.getString("note")
        ), (UUID) row.get("id"));

        JsonNode meta = parseJson(row.get("vulnerable_json"));
        JsonNode evidence = meta.path("evidence");
        String senderType = meta.path("senderType").asText("");
        String displayLevel = meta.path("displayLevel").asText("");
        String contactEmail = meta.path("contactEmail").asText("");
        boolean otpVerified = meta.path("otpVerified").asBoolean(false);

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
                displayLevel,
                safeText(row.get("contact_name")),
                safeText(row.get("contact_phone")),
                contactEmail,
                safeText(row.get("address_text")),
                decimalText(asBigDecimal(row.get("lat"))),
                decimalText(asBigDecimal(row.get("lng"))),
                asInteger(row.get("affected_people")),
                otpVerified,
                meta.path("incidentType").asText(""),
                toOffsetDateTime(row.get("created_at")),
                toOffsetDateTime(row.get("updated_at")),
                campaignId,
                needs,
                new ReliefRequestResponse.EvidenceSummary(
                        parseStringList(evidence.path("imageNames")),
                        parseStringList(evidence.path("docNames")),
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
            root.put("displayLevel", safe(request.displayLevel()));
            root.put("contactEmail", safe(request.contactEmail()));
            root.put("contactAddress", safe(request.contactAddress()));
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
}
