package com.example.cuutro_backend.repositories;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import com.fasterxml.jackson.databind.ObjectMapper;

import lombok.RequiredArgsConstructor;

@Repository
@RequiredArgsConstructor
public class AdminUserWriteJdbcRepository {
    private final JdbcTemplate jdbcTemplate;
    private final ObjectMapper objectMapper;

    public boolean existsByEmailExceptUser(String email, UUID excludedUserId) {
        if (email == null || email.isBlank()) return false;
        String sql = """
                select exists(
                  select 1 from users
                  where lower(email::text) = lower(?)
                    and (?::uuid is null or id <> ?::uuid)
                )
                """;
        Boolean exists = jdbcTemplate.queryForObject(sql, Boolean.class, email, excludedUserId, excludedUserId);
        return Boolean.TRUE.equals(exists);
    }

    public boolean existsByPhoneExceptUser(String phone, UUID excludedUserId) {
        if (phone == null || phone.isBlank()) return false;
        String sql = """
                select exists(
                  select 1 from users
                  where phone = ?
                    and (?::uuid is null or id <> ?::uuid)
                )
                """;
        Boolean exists = jdbcTemplate.queryForObject(sql, Boolean.class, phone, excludedUserId, excludedUserId);
        return Boolean.TRUE.equals(exists);
    }

    public UUID insertUser(String fullName, String email, String phone, String passwordHash, java.time.LocalDate dob, String addressText, String status) {
        UUID id = UUID.randomUUID();
        OffsetDateTime now = OffsetDateTime.now();
        jdbcTemplate.update("""
                insert into users(id, full_name, email, phone, password_hash, dob, address_text, status, created_at, updated_at)
                values (?, ?, ?, ?, ?, ?::date, ?, cast(? as user_status), ?, ?)
                """, id, fullName, email, phone, passwordHash, dob == null ? null : dob.toString(), addressText, status, now, now);
        return id;
    }

    public int updateUser(UUID userId, String fullName, String email, String phone, java.time.LocalDate dob, String addressText, String status) {
        return jdbcTemplate.update("""
                update users
                   set full_name = ?,
                       email = ?,
                       phone = ?,
                       dob = ?::date,
                       address_text = ?,
                       status = cast(? as user_status),
                       updated_at = now()
                 where id = ?
                """, fullName, email, phone, dob == null ? null : dob.toString(), addressText, status, userId);
    }

    public void upsertRole(UUID userId, String role) {
        jdbcTemplate.update("""
                insert into user_account_role(user_id, role)
                values (?, cast(? as account_role))
                on conflict (user_id) do update set role = excluded.role
                """, userId, role);
    }

    public void upsertVolunteerProfile(
            UUID userId,
            java.time.LocalDate dob,
            String addressText,
            String verifiedStatus,
            String availableStatus,
            String cccdNumber,
            String driverLicenseNo,
            String emergencyName,
            String emergencyPhone,
            String skillsNote,
            String areaNote,
            List<String> skillsCodes,
            List<String> areaCodes
    ) {
        jdbcTemplate.update("""
                insert into volunteer_profile(
                  user_id, dob, address_text, verified_status, available_status,
                  cccd_number, driver_license_no, emergency_name, emergency_phone,
                  skills_note, area_note, skills_codes, area_codes, updated_at
                ) values (
                  ?, ?::date, ?, ?, ?,
                  ?, ?, ?, ?,
                  ?, ?, ?::jsonb, ?::jsonb, now()
                )
                on conflict (user_id) do update set
                  dob = excluded.dob,
                  address_text = excluded.address_text,
                  verified_status = excluded.verified_status,
                  available_status = excluded.available_status,
                  cccd_number = excluded.cccd_number,
                  driver_license_no = excluded.driver_license_no,
                  emergency_name = excluded.emergency_name,
                  emergency_phone = excluded.emergency_phone,
                  skills_note = excluded.skills_note,
                  area_note = excluded.area_note,
                  skills_codes = excluded.skills_codes,
                  area_codes = excluded.area_codes,
                  updated_at = now()
                """,
                userId,
                dob == null ? null : dob.toString(),
                addressText,
                verifiedStatus,
                availableStatus,
                cccdNumber,
                driverLicenseNo,
                emergencyName,
                emergencyPhone,
                skillsNote,
                areaNote,
                toJson(skillsCodes),
                toJson(areaCodes)
        );
    }

    public int updateStatus(UUID userId, String status) {
        return jdbcTemplate.update("""
                update users
                   set status = cast(? as user_status),
                       updated_at = now()
                 where id = ?
                """, status, userId);
    }

    public int updateVolunteerVerification(UUID userId, String verifiedStatus, String availableStatus) {
        return jdbcTemplate.update("""
                update volunteer_profile
                   set verified_status = ?,
                       available_status = ?,
                       updated_at = now()
                 where user_id = ?
                """, verifiedStatus, availableStatus, userId);
    }

    public boolean hasVolunteerProfile(UUID userId) {
        Boolean exists = jdbcTemplate.queryForObject(
                "select exists(select 1 from volunteer_profile where user_id = ?)",
                Boolean.class,
                userId
        );
        return Boolean.TRUE.equals(exists);
    }

    public void insertAudit(String entityType, UUID entityId, String action, UUID actorUserId, String noteJson) {
        jdbcTemplate.update("""
                insert into audit_log(entity_type, entity_id, action, actor_user_id, before_json, after_json)
                values (?, ?, ?, ?, '{}'::jsonb, cast(? as jsonb))
                """, entityType, entityId, action, actorUserId, noteJson == null ? "{}" : noteJson);
    }

    private String toJson(List<String> values) {
        try {
            return objectMapper.writeValueAsString(values == null ? List.of() : values);
        } catch (Exception ex) {
            return "[]";
        }
    }
}
