package com.example.cuutro_backend.security;

import java.util.Locale;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

import com.example.cuutro_backend.constants.Roles;
import com.example.cuutro_backend.services.auth.JwtService;

@Component
public class CurrentUserProvider {

    public JwtService.TokenPrincipal requirePrincipal() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || authentication.getPrincipal() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Cần đăng nhập");
        }
        Object principal = authentication.getPrincipal();
        if (principal instanceof JwtService.TokenPrincipal tokenPrincipal) {
            return tokenPrincipal;
        }
        throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Token không hợp lệ");
    }

    public UUID requireUserId() {
        return requirePrincipal().userId();
    }

    public void requireVolunteerOrAdmin() {
        String role = normalizeRole(requirePrincipal().role());
        if (!Roles.VOLUNTEER.equals(role) && !Roles.ADMIN.equals(role)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Bạn không có quyền truy cập");
        }
    }

    /** Volunteer-only actions (admin uses /api/admin/...). */
    public void requireVolunteer() {
        String role = normalizeRole(requirePrincipal().role());
        if (!Roles.VOLUNTEER.equals(role)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Chỉ tình nguyện viên được dùng chức năng này");
        }
    }

    private String normalizeRole(String role) {
        if (role == null || role.isBlank()) return "";
        String normalized = role.trim().toUpperCase(Locale.ROOT);
        if (normalized.startsWith("ROLE_")) {
            return normalized.substring("ROLE_".length());
        }
        return normalized;
    }
}

