package com.example.cuutro_backend.repositories;

import java.math.BigDecimal;
import java.sql.ResultSet;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

import com.example.cuutro_backend.dtos.admin.users.AdminUserDtos;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;

final class AdminUserReadRowMapper {
    private static final TypeReference<List<String>> STRING_LIST = new TypeReference<>() {
    };

    private final ObjectMapper objectMapper;

    AdminUserReadRowMapper(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
    }

    AdminUserDtos.ListItemResponse toListItem(ResultSet rs) throws java.sql.SQLException {
        UUID id = rs.getObject("id", UUID.class);
        String role = rs.getString("role");
        return new AdminUserDtos.ListItemResponse(
                id,
                AdminUserReadSupport.buildCode(id, role),
                rs.getString("full_name"),
                rs.getString("email"),
                rs.getString("phone"),
                role,
                rs.getString("status"),
                rs.getString("verified_status"),
                rs.getObject("updated_at", OffsetDateTime.class)
        );
    }

    AdminUserDtos.DetailResponse toDetail(ResultSet rs) throws java.sql.SQLException {
        UUID id = rs.getObject("id", UUID.class);
        String role = rs.getString("role");
        String verified = rs.getString("verified_status");
        AdminUserDtos.VolunteerProfile volunteer = verified == null ? null : new AdminUserDtos.VolunteerProfile(
                verified,
                rs.getString("available_status"),
                rs.getString("cccd_number"),
                rs.getString("driver_license_no"),
                rs.getString("emergency_name"),
                rs.getString("emergency_phone"),
                rs.getString("skills_note"),
                rs.getString("area_note"),
                parseList(rs.getString("skills_codes_json")),
                parseList(rs.getString("area_codes_json")),
                rs.getObject("volunteer_updated_at", OffsetDateTime.class)
        );
        return new AdminUserDtos.DetailResponse(
                id,
                AdminUserReadSupport.buildCode(id, role),
                rs.getString("full_name"),
                rs.getString("email"),
                rs.getString("phone"),
                role,
                rs.getString("status"),
                rs.getObject("dob", java.time.LocalDate.class),
                rs.getString("address_text"),
                rs.getString("notes"),
                rs.getObject("created_at", OffsetDateTime.class),
                rs.getObject("updated_at", OffsetDateTime.class),
                new AdminUserDtos.ActivityStats(
                        rs.getLong("requests_count"),
                        rs.getLong("donations_count"),
                        rs.getLong("missions_count"),
                        rs.getObject("total_donated", BigDecimal.class)
                ),
                volunteer,
                List.of(),
                List.of()
        );
    }

    private List<String> parseList(String raw) {
        if (raw == null || raw.isBlank()) return List.of();
        try {
            return objectMapper.readValue(raw, STRING_LIST);
        } catch (Exception ex) {
            return List.of();
        }
    }
}
