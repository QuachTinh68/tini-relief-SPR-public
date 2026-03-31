package com.example.cuutro_backend.services.auth;

import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Date;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jws;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import jakarta.annotation.PostConstruct;
import javax.crypto.SecretKey;

@Service
public class JwtService {
    private static final String CLAIM_TOKEN_TYPE = "tokenType";
    private static final String CLAIM_ROLE = "role";
    private static final String TOKEN_TYPE_REFRESH = "REFRESH";

    private final String jwtSecret;
    private final long refreshExpirationSeconds;

    private SecretKey signingKey;

    public JwtService(
            @Value("${security.jwt.secret}") String jwtSecret,
            @Value("${security.jwt.refresh-token-expiration-seconds:604800}") long refreshExpirationSeconds
    ) {
        this.jwtSecret = jwtSecret;
        this.refreshExpirationSeconds = refreshExpirationSeconds;
    }

    @PostConstruct
    public void init() {
        this.signingKey = Keys.hmacShaKeyFor(jwtSecret.getBytes(StandardCharsets.UTF_8));
    }

    public String generateRefreshToken(UUID userId, String email, String role) {
        return buildToken(userId, email, role, TOKEN_TYPE_REFRESH, refreshExpirationSeconds);
    }

    public long getRefreshExpirationSeconds() {
        return refreshExpirationSeconds;
    }

    public TokenPrincipal validateRefreshToken(String refreshToken) {
        Claims claims = parse(refreshToken);
        String tokenType = claims.get(CLAIM_TOKEN_TYPE, String.class);
        if (!TOKEN_TYPE_REFRESH.equals(tokenType)) {
            throw new IllegalArgumentException("Invalid token type");
        }
        return buildPrincipal(claims);
    }

    private String buildToken(UUID userId, String email, String role, String tokenType, long expirationSeconds) {
        Instant now = Instant.now();
        Instant expiresAt = now.plusSeconds(expirationSeconds);
        return Jwts.builder()
                .subject(userId.toString())
                .issuedAt(Date.from(now))
                .expiration(Date.from(expiresAt))
                .claim("email", email)
                .claim(CLAIM_ROLE, role)
                .claim(CLAIM_TOKEN_TYPE, tokenType)
                .signWith(signingKey)
                .compact();
    }

    private Claims parse(String token) {
        Jws<Claims> jws = Jwts.parser()
                .verifyWith(signingKey)
                .build()
                .parseSignedClaims(token);
        return jws.getPayload();
    }

    private TokenPrincipal buildPrincipal(Claims claims) {
        return new TokenPrincipal(
                UUID.fromString(claims.getSubject()),
                claims.get("email", String.class),
                claims.get(CLAIM_ROLE, String.class)
        );
    }

    public record TokenPrincipal(UUID userId, String email, String role) {
    }
}
