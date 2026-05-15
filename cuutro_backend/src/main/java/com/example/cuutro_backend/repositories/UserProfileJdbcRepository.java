package com.example.cuutro_backend.repositories;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.OffsetDateTime;
import java.util.Locale;
import java.util.Optional;
import java.util.UUID;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

import com.example.cuutro_backend.dtos.user.UserProfileResponse;

import lombok.RequiredArgsConstructor;

@Repository
@RequiredArgsConstructor
public class UserProfileJdbcRepository {
    private final JdbcTemplate jdbcTemplate;

    public Optional<UserProfileResponse> findById(UUID userId) {
        String sql = """
                select u.id,
                       coalesce(r.role::text, 'USER') as role,
                       u.status::text as status,
                       u.full_name,
                       u.email,
                       u.phone,
                       u.avatar_url,
                       u.dob,
                       coalesce(nullif(u.address_text, ''), vp.address_text, '') as address,
                       u.created_at,
                       u.updated_at
                  from users u
             left join user_account_role r on r.user_id = u.id
             left join volunteer_profile vp on vp.user_id = u.id
                 where u.id = ?
                 limit 1
                """;
        return jdbcTemplate.query(sql, rowMapper(), userId).stream().findFirst();
    }

    public Optional<UUID> findUserIdByEmail(String email) {
        if (email == null || email.isBlank()) return Optional.empty();
        String sql = "select id from users where lower(email::text) = ? limit 1";
        String normalized = email.trim().toLowerCase(Locale.ROOT);
        return jdbcTemplate.query(sql, (rs, rowNum) -> rs.getObject("id", UUID.class), normalized)
                .stream()
                .findFirst();
    }

    public Optional<UUID> findUserIdByPhone(String phone) {
        if (phone == null || phone.isBlank()) return Optional.empty();
        String sql = "select id from users where phone = ? limit 1";
        String normalized = phone.trim();
        return jdbcTemplate.query(sql, (rs, rowNum) -> rs.getObject("id", UUID.class), normalized)
                .stream()
                .findFirst();
    }

    public void updateBasicProfile(
            UUID userId,
            String fullName,
            String email,
            String phone,
            String dobIso,
            String address
    ) {
        String sql = """
                update users
                   set full_name = ?,
                       email = ?,
                       phone = ?,
                       dob = ?::date,
                       address_text = ?,
                       updated_at = ?
                 where id = ?
                """;
        jdbcTemplate.update(
                sql,
                fullName,
                email,
                phone,
                dobIso,
                address,
                OffsetDateTime.now(),
                userId
        );
    }

    public void updateAvatarUrl(UUID userId, String avatarUrl) {
        String sql = """
                update users
                   set avatar_url = ?,
                       updated_at = ?
                 where id = ?
                """;
        jdbcTemplate.update(sql, avatarUrl, OffsetDateTime.now(), userId);
    }

    private RowMapper<UserProfileResponse> rowMapper() {
        return (rs, rowNum) -> toResponse(rs);
    }

    private UserProfileResponse toResponse(ResultSet rs) throws SQLException {
        return new UserProfileResponse(
                rs.getObject("id", UUID.class),
                rs.getString("role"),
                rs.getString("status"),
                rs.getString("full_name"),
                rs.getString("email"),
                rs.getString("phone"),
                rs.getString("avatar_url"),
                rs.getObject("dob", java.time.LocalDate.class),
                rs.getString("address"),
                rs.getObject("created_at", OffsetDateTime.class),
                rs.getObject("updated_at", OffsetDateTime.class)
        );
    }
}
