package com.example.cuutro_backend.repositories.volunteer;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

import com.example.cuutro_backend.dtos.volunteer.VolunteerProfileResponse;
import com.example.cuutro_backend.dtos.volunteer.VolunteerRegistrationRequest;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

import lombok.RequiredArgsConstructor;

@Repository
@RequiredArgsConstructor
public class VolunteerJdbcRepository {

    private final JdbcTemplate jdbcTemplate;
    private final ObjectMapper objectMapper;

    public UUID insertVolunteerUser(
            String fullName,
            String email,
            String phone,
            String passwordHash,
            LocalDate dob
    ) {
        UUID id = UUID.randomUUID();
        OffsetDateTime now = OffsetDateTime.now();
        String normalizedEmail = email == null || email.isBlank() ? null : email.trim().toLowerCase();
        String normalizedPhone = phone == null || phone.isBlank() ? null : phone.trim();

        jdbcTemplate.update("""
                        insert into users(id, email, phone, password_hash, full_name, dob, status, created_at, updated_at)
                        values (?, ?, ?, ?, ?, ?::date, 'ACTIVE'::user_status, ?, ?)
                        """,
                id,
                normalizedEmail,
                normalizedPhone,
                passwordHash,
                fullName == null ? null : fullName.trim(),
                dob == null ? null : dob.toString(),
                now,
                now
        );

        jdbcTemplate.update("""
                        insert into user_account_role(user_id, role)
                        values (?, 'VOLUNTEER'::account_role)
                        on conflict (user_id) do update set role = excluded.role
                        """,
                id
        );
        return id;
    }

    public void updateExistingUserForVolunteer(
            UUID userId,
            String fullName,
            String email,
            String phone,
            LocalDate dob
    ) {
        OffsetDateTime now = OffsetDateTime.now();
        String normalizedEmail = email == null || email.isBlank() ? null : email.trim().toLowerCase();
        String normalizedPhone = phone == null || phone.isBlank() ? null : phone.trim();
        jdbcTemplate.update("""
                        update users
                           set full_name = ?,
                               email = ?,
                               phone = ?,
                               dob = ?::date,
                               updated_at = ?
                         where id = ?
                        """,
                fullName == null ? null : fullName.trim(),
                normalizedEmail,
                normalizedPhone,
                dob == null ? null : dob.toString(),
                now,
                userId
        );
    }

    public void upsertVolunteerRole(UUID userId) {
        jdbcTemplate.update("""
                        insert into user_account_role(user_id, role)
                        values (?, 'VOLUNTEER'::account_role)
                        on conflict (user_id) do update set role = excluded.role
                        """,
                userId
        );
    }

    public void upsertVolunteerProfile(UUID userId, VolunteerRegistrationRequest r) {
        OffsetDateTime now = OffsetDateTime.now();
        String skillsJson = jsonString(objectMapper, r.skills());
        String areaJson = jsonString(objectMapper, r.area());
        String daysJson = jsonString(objectMapper, r.availableDays());
        String slotsJson = jsonString(objectMapper, r.availableSlots());

        jdbcTemplate.update("""
                        insert into volunteer_profile(
                          user_id, dob, address_text, cccd_number, driver_license_no,
                          emergency_name, emergency_phone, skills_note, area_note,
                          available_status, verified_status, updated_at,
                          driver_license_class, experience_note,
                          available_days, available_slots, preferred_shift,
                          skills_codes, skills_other, area_codes, area_other,
                          consent_truth, consent_safety, consent_privacy, consent_contact,
                          consents_accepted_at
                        ) values (
                          ?, ?::date, ?, ?, ?,
                          ?, ?, ?, ?,
                          ?, 'PENDING', ?,
                          ?, ?,
                          ?::jsonb, ?::jsonb, ?,
                          ?::jsonb, ?, ?::jsonb, ?,
                          ?, ?, ?, ?,
                          ?
                        )
                        on conflict (user_id) do update set
                          dob = excluded.dob,
                          address_text = excluded.address_text,
                          cccd_number = excluded.cccd_number,
                          driver_license_no = excluded.driver_license_no,
                          emergency_name = excluded.emergency_name,
                          emergency_phone = excluded.emergency_phone,
                          skills_note = excluded.skills_note,
                          area_note = excluded.area_note,
                          available_status = excluded.available_status,
                          verified_status = 'PENDING',
                          updated_at = excluded.updated_at,
                          driver_license_class = excluded.driver_license_class,
                          experience_note = excluded.experience_note,
                          available_days = excluded.available_days,
                          available_slots = excluded.available_slots,
                          preferred_shift = excluded.preferred_shift,
                          skills_codes = excluded.skills_codes,
                          skills_other = excluded.skills_other,
                          area_codes = excluded.area_codes,
                          area_other = excluded.area_other,
                          consent_truth = excluded.consent_truth,
                          consent_safety = excluded.consent_safety,
                          consent_privacy = excluded.consent_privacy,
                          consent_contact = excluded.consent_contact,
                          consents_accepted_at = excluded.consents_accepted_at
                        """,
                userId,
                r.dob().toString(),
                r.addressText(),
                r.cccdNumber(),
                blankToNull(r.driverLicenseNo()),
                r.emergencyName(),
                r.emergencyPhone(),
                blankToNull(r.skillsNote()),
                blankToNull(r.areaNote()),
                r.availableStatus(),
                now,
                r.driverLicenseClass(),
                blankToNull(r.experienceNote()),
                daysJson,
                slotsJson,
                blankToNull(r.preferredShift()),
                skillsJson,
                blankToNull(r.skillsOther()),
                areaJson,
                blankToNull(r.areaOther()),
                Boolean.TRUE.equals(r.consentTruth()),
                Boolean.TRUE.equals(r.consentSafety()),
                Boolean.TRUE.equals(r.consentPrivacy()),
                Boolean.TRUE.equals(r.consentContact()),
                now
        );
    }

    public void insertAttachmentRow(
            UUID attachmentId,
            UUID uploaderUserId,
            String fileUrl,
            String mimeType,
            long fileSize,
            String originalName,
            String fileExt,
            String storageKey,
            String attachmentType
    ) {
        jdbcTemplate.update("""
                        insert into attachment(
                          id, uploader_user_id, file_url, mime_type, file_size, is_public,
                          original_name, file_ext, storage_key, attachment_type
                        ) values (?, ?, ?, ?, ?, false, ?, ?, ?, ?)
                        """,
                attachmentId,
                uploaderUserId,
                fileUrl,
                mimeType,
                fileSize,
                originalName,
                fileExt,
                storageKey,
                attachmentType
        );
    }

    public void linkAttachment(String entityType, UUID entityId, UUID attachmentId) {
        jdbcTemplate.update("""
                        insert into entity_attachment(id, entity_type, entity_id, attachment_id)
                        values (?, ?, ?, ?)
                        """,
                UUID.randomUUID(),
                entityType,
                entityId,
                attachmentId
        );
    }

    public Optional<VolunteerProfileResponse> findProfile(UUID userId) {
        String sql = """
                select user_id, dob, address_text, cccd_number, driver_license_no,
                       driver_license_class, emergency_name, emergency_phone,
                       skills_note, area_note, experience_note,
                       available_status, verified_status,
                       skills_codes, area_codes, available_days, available_slots,
                       preferred_shift, skills_other, area_other,
                       consent_truth, updated_at
                from volunteer_profile where user_id = ?
                """;
        List<VolunteerProfileResponse> list = jdbcTemplate.query(sql, profileMapper(), userId);
        return list.stream().findFirst();
    }

    private RowMapper<VolunteerProfileResponse> profileMapper() {
        return (rs, __) -> {
            JsonNode skills = readJson(jsonRaw(rs, "skills_codes"));
            JsonNode areas = readJson(jsonRaw(rs, "area_codes"));
            JsonNode days = readJson(jsonRaw(rs, "available_days"));
            JsonNode slots = readJson(jsonRaw(rs, "available_slots"));
            return new VolunteerProfileResponse(
                    rs.getObject("user_id", UUID.class),
                    rs.getObject("dob", LocalDate.class),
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
                    skills,
                    areas,
                    days,
                    slots,
                    rs.getString("preferred_shift"),
                    rs.getString("skills_other"),
                    rs.getString("area_other"),
                    rs.getObject("consent_truth") != null ? rs.getBoolean("consent_truth") : null,
                    rs.getObject("updated_at", OffsetDateTime.class)
            );
        };
    }

    private static String jsonRaw(ResultSet rs, String col) throws SQLException {
        return rs.getString(col);
    }

    private JsonNode readJson(String raw) {
        if (raw == null || raw.isBlank()) return objectMapper.createArrayNode();
        try {
            return objectMapper.readTree(raw);
        } catch (Exception ex) {
            return objectMapper.createArrayNode();
        }
    }

    private String jsonString(ObjectMapper mapper, List<String> list) {
        try {
            return mapper.writeValueAsString(list == null ? List.of() : list);
        } catch (Exception ex) {
            throw new IllegalStateException(ex);
        }
    }

    private static String blankToNull(String s) {
        return s == null || s.isBlank() ? null : s.trim();
    }
}
