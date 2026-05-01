package com.example.cuutro_backend.security.service;

import java.util.List;

import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import com.example.cuutro_backend.constants.Roles;
import com.example.cuutro_backend.security.repo.UserSecurityRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class UserDetailsServiceImpl implements UserDetailsService {
    private final UserSecurityRepository userSecurityRepository;

    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        UserSecurityRepository.SecurityUserRow row = userSecurityRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("Không tìm thấy tài khoản với email: " + email));

        String role = normalizeRole(row.role());
        return User.withUsername(row.email())
                .password(row.passwordHash())
                .authorities(List.of(new SimpleGrantedAuthority("ROLE_" + role)))
                .build();
    }

    private String normalizeRole(String role) {
        if (role == null || role.isBlank()) {
            return Roles.USER;
        }
        return role.trim().toUpperCase();
    }
}
