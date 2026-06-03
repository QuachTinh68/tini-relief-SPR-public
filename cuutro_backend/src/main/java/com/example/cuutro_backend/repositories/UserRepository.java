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

import lombok.RequiredArgsConstructor;

@Repository
@RequiredArgsConstructor
public class UserRepository {
    private final JdbcTemplate jdbcTemplate;

    public Optional<AuthUserRow> findByEmail(String email) {
        String sql = """
                select u.id, u.full_name, u.email, u.phone, u.avatar_url, u.password_hash, r.role
                from users u
                left join user_account_role r on r.user_id = u.id
                where lower(u.email::text) = ?
                limit 1
                """;

        String normalizedEmail = email == null ? "" : email.trim().toLowerCase(Locale.ROOT);
        return jdbcTemplate.query(sql, authUserRowMapper(), normalizedEmail).stream().findFirst();
    }

    public Optional<AuthUserRow> findByPhone(String phone) {
        String sql = """
                select u.id, u.full_name, u.email, u.phone, u.avatar_url, u.password_hash, r.role
                from users u
                left join user_account_role r on r.user_id = u.id
                where u.phone = ?
                limit 1
                """;
        String normalizedPhone = phone == null ? "" : phone.trim();
        return jdbcTemplate.query(sql, authUserRowMapper(), normalizedPhone).stream().findFirst();
    }

    public Optional<AuthUserRow> findById(UUID userId) {
        String sql = """
                select u.id, u.full_name, u.email, u.phone, u.avatar_url, u.password_hash, r.role
                from users u
                left join user_account_role r on r.user_id = u.id
                where u.id = ?
                limit 1
                """;
        return jdbcTemplate.query(sql, authUserRowMapper(), userId).stream().findFirst();
    }

    public boolean existsByEmail(String email) {
        String sql = "select exists(select 1 from users where lower(email::text) = ?)";
        String normalizedEmail = email == null ? "" : email.trim().toLowerCase(Locale.ROOT);
        Boolean exists = jdbcTemplate.queryForObject(sql, Boolean.class, normalizedEmail);
        return Boolean.TRUE.equals(exists);
    }

    public boolean existsByPhone(String phone) {
        String sql = "select exists(select 1 from users where phone = ?)";
        String normalizedPhone = phone == null ? "" : phone.trim();
        Boolean exists = jdbcTemplate.queryForObject(sql, Boolean.class, normalizedPhone);
        return Boolean.TRUE.equals(exists);
    }

    public AuthUserRow insert(String fullName, String email, String phone, String passwordHash) {
        UUID userId = UUID.randomUUID();

        String insertUserSql = """
                insert into users(id, email, phone, password_hash, full_name, status, created_at, updated_at)
                values (?, ?, ?, ?, ?, 'ACTIVE', ?, ?)
                """;

        OffsetDateTime now = OffsetDateTime.now();
        jdbcTemplate.update(
                insertUserSql,
                userId,
                email == null ? null : email.trim().toLowerCase(Locale.ROOT),
                phone == null ? null : phone.trim(),
                passwordHash,
                fullName == null ? null : fullName.trim(),
                now,
                now
        );

        String insertRoleSql = """
                insert into user_account_role(user_id, role)
                values (?, 'USER')
                on conflict (user_id) do nothing
                """;
        jdbcTemplate.update(insertRoleSql, userId);

        return findByEmail(email).orElseThrow(() -> new IllegalStateException("Cannot read inserted user"));
    }

    public int updatePasswordByEmail(String email, String passwordHash) {
        String sql = """
                update users
                set password_hash = ?, updated_at = ?
                where lower(email::text) = ?
                """;
        String normalizedEmail = email == null ? "" : email.trim().toLowerCase(Locale.ROOT);
        return jdbcTemplate.update(sql, passwordHash, OffsetDateTime.now(), normalizedEmail);
    }

    public int updatePasswordById(UUID userId, String passwordHash) {
        String sql = """
                update users
                set password_hash = ?, updated_at = ?
                where id = ?
                """;
        return jdbcTemplate.update(sql, passwordHash, OffsetDateTime.now(), userId);
    }

    private RowMapper<AuthUserRow> authUserRowMapper() {
        return (rs, rowNum) -> toRow(rs);
    }

    private AuthUserRow toRow(ResultSet rs) throws SQLException {
        return new AuthUserRow(
                rs.getObject("id", UUID.class),
                rs.getString("full_name"),
                rs.getString("email"),
                rs.getString("phone"),
                rs.getString("avatar_url"),
                rs.getString("password_hash"),
                rs.getString("role")
        );
    }

    public record AuthUserRow(
            UUID id,
            String fullName,
            String email,
            String phone,
            String avatarUrl,
            String passwordHash,
            String role
    ) {
    }
}
