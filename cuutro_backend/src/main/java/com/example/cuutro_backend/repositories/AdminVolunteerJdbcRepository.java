package com.example.cuutro_backend.repositories;

import java.util.List;
import java.util.UUID;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import com.example.cuutro_backend.dtos.admin.volunteers.VolunteerOptionResponse;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

import lombok.RequiredArgsConstructor;

@Repository
@RequiredArgsConstructor
public class AdminVolunteerJdbcRepository {

    private final JdbcTemplate jdbcTemplate;
    private final ObjectMapper objectMapper;

    private List<String> parseJsonTextArray(String rawJsonArrayText) {
        if (rawJsonArrayText == null || rawJsonArrayText.isBlank()) {
            return List.of();
        }
        try {
            JsonNode node = objectMapper.readTree(rawJsonArrayText);
            if (!node.isArray()) return List.of();
            java.util.ArrayList<String> out = new java.util.ArrayList<>();
            node.forEach((n) -> {
                String v = n.asText("");
                if (v != null && !v.isBlank()) out.add(v);
            });
            return out;
        } catch (Exception ignored) {
            return List.of();
        }
    }

    /**
     * Tình nguyện viên: có hồ sơ {@code volunteer_profile} và vai trò tài khoản VOLUNTEER.
     */
    public List<VolunteerOptionResponse> listActiveVolunteers() {
        return jdbcTemplate.query(
                """
                        select u.id,
                               coalesce(nullif(trim(u.full_name), ''), '—') as full_name,
                               coalesce(u.phone::text, '') as phone,
                               coalesce(u.email::text, '') as email,
                               coalesce(vp.area_note, '') as area_note,
                               coalesce(vp.skills_note, '') as skills_note,
                               coalesce(vp.area_codes::text, '[]') as area_codes_json,
                               coalesce(vp.skills_codes::text, '[]') as skills_codes_json
                        from users u
                        inner join user_account_role r
                          on r.user_id = u.id and r.role = 'VOLUNTEER'::account_role
                        inner join volunteer_profile vp on vp.user_id = u.id
                        where u.status = 'ACTIVE'::user_status
                          and cast(vp.verified_status as text) = 'VERIFIED'
                        order by lower(trim(u.full_name)), u.id
                        """,
                (rs, __) ->
                        new VolunteerOptionResponse(
                                rs.getObject("id", UUID.class),
                                rs.getString("full_name"),
                                rs.getString("phone"),
                                rs.getString("email"),
                                rs.getString("area_note"),
                                rs.getString("skills_note"),
                                parseJsonTextArray(rs.getString("area_codes_json")),
                                parseJsonTextArray(rs.getString("skills_codes_json"))
                        ));
    }
}
