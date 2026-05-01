package com.example.cuutro_backend.repositories.volunteer;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import com.example.cuutro_backend.dtos.volunteer.VolunteerProfileViewResponse.SupportRequestHistoryItem;
import com.example.cuutro_backend.dtos.volunteer.VolunteerProfileViewResponse.VolunteerAttachmentItem;
import com.example.cuutro_backend.dtos.volunteer.VolunteerProfileViewResponse.VolunteerDetails;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;

import lombok.RequiredArgsConstructor;

@Repository
@RequiredArgsConstructor
public class VolunteerProfileViewJdbcRepository {
    private static final TypeReference<List<String>> STRING_LIST = new TypeReference<>() {};
    private final JdbcTemplate jdbcTemplate;
    private final ObjectMapper objectMapper;

    public Optional<ProfileRow> findProfile(UUID userId) {
        List<ProfileRow> rows = jdbcTemplate.query("""
                select u.id, u.full_name, u.email, u.phone, u.dob, u.status::text as account_status,
                       u.avatar_url, u.updated_at as user_updated_at, uar.role::text as role,
                       vp.address_text, vp.cccd_number, vp.driver_license_no, vp.driver_license_class,
                       vp.emergency_name, vp.emergency_phone, vp.skills_note, vp.area_note, vp.experience_note,
                       vp.available_status, vp.verified_status, vp.skills_codes::text as skills_codes_json,
                       vp.skills_other, vp.area_codes::text as area_codes_json, vp.area_other,
                       vp.available_days::text as available_days_json, vp.available_slots::text as available_slots_json,
                       vp.preferred_shift, vp.consents_accepted_at, vp.updated_at as volunteer_updated_at
                from users u
                left join volunteer_profile vp on vp.user_id = u.id
                left join user_account_role uar on uar.user_id = u.id
                where u.id = ?
                limit 1
                """, (rs, __) -> new ProfileRow(
                rs.getObject("id", UUID.class),
                rs.getString("role"),
                rs.getString("full_name"),
                rs.getString("email"),
                rs.getString("phone"),
                rs.getObject("dob", LocalDate.class),
                rs.getString("account_status"),
                rs.getString("avatar_url"),
                rs.getObject("user_updated_at", OffsetDateTime.class),
                new VolunteerDetails(
                        rs.getString("address_text"),
                        rs.getString("cccd_number"),
                        rs.getString("driver_license_no"),
                        rs.getString("driver_license_class"),
                        rs.getString("emergency_name"),
                        rs.getString("emergency_phone"),
                        rs.getString("skills_note"),
                        rs.getString("area_note"),
                        rs.getString("experience_note"),
                        rs.getString("available_status"),
                        rs.getString("verified_status"),
                        parseStringList(rs.getString("skills_codes_json")),
                        rs.getString("skills_other"),
                        parseStringList(rs.getString("area_codes_json")),
                        rs.getString("area_other"),
                        parseStringList(rs.getString("available_days_json")),
                        parseStringList(rs.getString("available_slots_json")),
                        rs.getString("preferred_shift"),
                        rs.getObject("consents_accepted_at", OffsetDateTime.class)
                )
        ), userId);
        return rows.stream().findFirst();
    }

    public List<VolunteerAttachmentItem> findVolunteerFiles(UUID userId) {
        return jdbcTemplate.query("""
                select a.id, coalesce(a.attachment_type, 'FILE') as attachment_type, a.original_name,
                       a.file_url, a.mime_type, a.is_public, a.created_at
                from entity_attachment ea
                join attachment a on a.id = ea.attachment_id
                where ea.entity_type = 'volunteer_user' and ea.entity_id = ?
                order by a.created_at desc
                """, (rs, __) -> new VolunteerAttachmentItem(
                rs.getObject("id", UUID.class),
                rs.getString("attachment_type"),
                rs.getString("original_name"),
                rs.getString("file_url"),
                rs.getString("mime_type"),
                rs.getObject("is_public", Boolean.class),
                rs.getObject("created_at", OffsetDateTime.class)
        ), userId);
    }

    public List<SupportRequestHistoryItem> findSupportRequests(UUID userId, int limit) {
        return jdbcTemplate.query("""
                select id, title, status::text as status, severity::text as severity, address_text, created_at
                from yeu_cau
                where requester_user_id = ?
                order by created_at desc
                limit ?
                """, (rs, __) -> {
            UUID id = rs.getObject("id", UUID.class);
            return new SupportRequestHistoryItem(
                    id,
                    "YC-" + id.toString().replace("-", "").substring(0, 8).toUpperCase(),
                    rs.getString("title"),
                    rs.getString("status"),
                    rs.getString("severity"),
                    rs.getString("address_text"),
                    rs.getObject("created_at", OffsetDateTime.class)
            );
        }, userId, Math.max(1, limit));
    }

    public void updateBasicUser(UUID userId, String fullName, String email, String phone, LocalDate dob) {
        jdbcTemplate.update("""
                update users
                set full_name = ?, email = ?, phone = ?, dob = ?::date, updated_at = now()
                where id = ?
                """, fullName, email, phone, dob == null ? null : dob.toString(), userId);
    }

    public void updateVolunteerProfile(UUID userId, com.example.cuutro_backend.dtos.volunteer.VolunteerProfileUpdateRequest r) {
        jdbcTemplate.update("""
                update volunteer_profile
                set address_text = ?, emergency_name = ?, emergency_phone = ?, skills_note = ?, area_note = ?,
                    experience_note = ?, skills_codes = ?::jsonb, skills_other = ?, area_codes = ?::jsonb,
                    area_other = ?, available_days = ?::jsonb, available_slots = ?::jsonb, updated_at = now()
                where user_id = ?
                """,
                r.addressText(), r.emergencyName(), r.emergencyPhone(), r.skillsNote(), r.areaNote(), r.experienceNote(),
                toJson(r.skillsCodes()), blankToNull(r.skillsOther()), toJson(r.areaCodes()), blankToNull(r.areaOther()),
                toJson(r.availableDays()), toJson(r.availableSlots()), userId);
    }

    public record ProfileRow(UUID userId, String role, String fullName, String email, String phone, LocalDate dob,
                             String status, String avatarUrl, OffsetDateTime updatedAt, VolunteerDetails volunteer) {}

    private List<String> parseStringList(String raw) {
        if (raw == null || raw.isBlank()) return List.of();
        try { return objectMapper.readValue(raw, STRING_LIST); } catch (Exception ex) { return List.of(); }
    }
    private String toJson(List<String> list) {
        try { return objectMapper.writeValueAsString(list == null ? List.of() : list); } catch (Exception ex) { return "[]"; }
    }
    private String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
