package com.example.cuutro_backend.services.auth;

import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Date;
import java.util.Optional;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import com.example.cuutro_backend.constants.Roles;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jws;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import jakarta.annotation.PostConstruct;
import javax.crypto.SecretKey;

@Service
public class JwtService {
    private static final String CLAIM_TOKEN_TYPE = "tokenType";
    private static final String CLAIM_ROLE = "role";
    private static final String TOKEN_TYPE_ACCESS = "ACCESS";
    private static final String TOKEN_TYPE_REFRESH = "REFRESH";

    private final String jwtSecret;
    private final long accessExpirationSeconds;
    private final long refreshExpirationSeconds;

    private SecretKey signingKey;

    public JwtService(
            @Value("${security.jwt.secret}") String jwtSecret,
            @Value("${security.jwt.access-token-expiration-seconds:900}") long accessExpirationSeconds,
            @Value("${security.jwt.refresh-token-expiration-seconds:604800}") long refreshExpirationSeconds
    ) {
        this.jwtSecret = jwtSecret;
        this.accessExpirationSeconds = accessExpirationSeconds;
        this.refreshExpirationSeconds = refreshExpirationSeconds;
    }

    @PostConstruct
    public void init() {
        this.signingKey = Keys.hmacShaKeyFor(jwtSecret.getBytes(StandardCharsets.UTF_8));
    }

    public String generateAccessToken(UUID userId, String email, String role) {
        return buildToken(userId, email, role, TOKEN_TYPE_ACCESS, accessExpirationSeconds);
    }

    public String generateRefreshToken(UUID userId, String email, String role) {
        return buildToken(userId, email, role, TOKEN_TYPE_REFRESH, refreshExpirationSeconds);
    }

    public long getAccessExpirationSeconds() {
        return accessExpirationSeconds;
    }

    public long getRefreshExpirationSeconds() {
        return refreshExpirationSeconds;
    }

    public TokenPrincipal validateAccessToken(String accessToken) {
        return validateTokenByType(accessToken, TOKEN_TYPE_ACCESS);
    }

    /** Dùng cho API tùy chọn đăng nhập (ví dụ AI chat FAQ công khai). */
    public Optional<TokenPrincipal> tryValidateAccessToken(String accessToken) {
        if (accessToken == null || accessToken.isBlank()) {
            return Optional.empty();
        }
        try {
            return Optional.of(validateAccessToken(accessToken));
        } catch (IllegalArgumentException ex) {
            return Optional.empty();
        }
    }

    public TokenPrincipal validateRefreshToken(String refreshToken) {
        return validateTokenByType(refreshToken, TOKEN_TYPE_REFRESH);
    }

    private TokenPrincipal validateTokenByType(String token, String expectedType) {
        Claims claims = parse(token);
        String tokenType = claims.get(CLAIM_TOKEN_TYPE, String.class);
        if (!expectedType.equals(tokenType)) {
            throw new IllegalArgumentException("Invalid token type");
        }
        return buildPrincipal(claims);
    }

    private String buildToken(UUID userId, String email, String role, String tokenType, long expirationSeconds) {
        Instant now = Instant.now();
        Instant expiresAt = now.plusSeconds(expirationSeconds);
        String normalizedRole = normalizeRole(role);
        return Jwts.builder()
                .subject(userId.toString())
                .issuedAt(Date.from(now))
                .expiration(Date.from(expiresAt))
                .claim("email", email)
                .claim(CLAIM_ROLE, normalizedRole)
                .claim(CLAIM_TOKEN_TYPE, tokenType)
                .signWith(signingKey)
                .compact();
    }

    private Claims parse(String token) {
        try {
            Jws<Claims> jws = Jwts.parser()
                    .verifyWith(signingKey)
                    .build()
                    .parseSignedClaims(token);
            return jws.getPayload();
        } catch (JwtException | IllegalArgumentException ex) {
            throw new IllegalArgumentException("Token không hợp lệ hoặc đã hết hạn", ex);
        }
    }

    private String normalizeRole(String role) {
        if (role == null || role.isBlank()) {
            return Roles.USER;
        }
        String normalized = role.trim().toUpperCase();
        if (normalized.startsWith("ROLE_")) {
            normalized = normalized.substring("ROLE_".length());
        }
        return normalized.isBlank() ? Roles.USER : normalized;
    }

    private TokenPrincipal buildPrincipal(Claims claims) {
        return new TokenPrincipal(
                UUID.fromString(claims.getSubject()),
                claims.get("email", String.class),
                normalizeRole(claims.get(CLAIM_ROLE, String.class))
        );
    }

    public record TokenPrincipal(UUID userId, String email, String role) {
    }
}
