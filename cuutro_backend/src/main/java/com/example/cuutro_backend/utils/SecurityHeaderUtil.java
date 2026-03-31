package com.example.cuutro_backend.utils;

public final class SecurityHeaderUtil {
    private SecurityHeaderUtil() {
    }

    public static String extractBearerToken(String authorizationHeader) {
        if (authorizationHeader == null) return null;
        String v = authorizationHeader.trim();
        if (v.isEmpty()) return null;
        if (v.regionMatches(true, 0, "Bearer", 0, "Bearer".length())) {
            String rest = v.substring("Bearer".length()).trim();
            return rest.isEmpty() ? null : rest;
        }
        return null;
    }
}

