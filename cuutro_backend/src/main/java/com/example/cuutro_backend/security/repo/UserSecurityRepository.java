package com.example.cuutro_backend.security.repo;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.Locale;
import java.util.Optional;
import java.util.UUID;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

import lombok.RequiredArgsConstructor;

@Repository
@RequiredArgsConstructor
public class UserSecurityRepository {
    private final JdbcTemplate jdbcTemplate;

    public Optional<SecurityUserRow> findByEmail(String email) {
        String sql = """
                select u.id, u.email, u.password_hash, u.full_name, r.role
                from users u
                left join user_account_role r on r.user_id = u.id
                where lower(u.email::text) = ?
                limit 1
                """;
        String normalizedEmail = email == null ? "" : email.trim().toLowerCase(Locale.ROOT);
        return jdbcTemplate.query(sql, rowMapper(), normalizedEmail).stream().findFirst();
    }

    private RowMapper<SecurityUserRow> rowMapper() {
        return (rs, rowNum) -> toRow(rs);
    }

    private SecurityUserRow toRow(ResultSet rs) throws SQLException {
        return new SecurityUserRow(
                rs.getObject("id", UUID.class),
                rs.getString("email"),
                rs.getString("password_hash"),
                rs.getString("full_name"),
                rs.getString("role")
        );
    }

    public record SecurityUserRow(
            UUID id,
            String email,
            String passwordHash,
            String fullName,
            String role
    ) {
    }
}
