package com.example.cuutro_backend.services.volunteer;

import java.util.Locale;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.example.cuutro_backend.dtos.volunteer.VolunteerProfileUpdateRequest;
import com.example.cuutro_backend.dtos.volunteer.VolunteerProfileViewResponse;
import com.example.cuutro_backend.repositories.UserRepository;
import com.example.cuutro_backend.repositories.volunteer.VolunteerProfileViewJdbcRepository;
import com.example.cuutro_backend.services.auth.JwtService;
import com.example.cuutro_backend.utils.SecurityHeaderUtil;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class VolunteerProfileViewService {
    private final JwtService jwtService;
    private final UserRepository userRepository;
    private final VolunteerProfileViewJdbcRepository repository;

    public VolunteerProfileViewResponse getMyProfileView(String authorizationHeader) {
        UUID userId = requireUserId(authorizationHeader);
        VolunteerProfileViewJdbcRepository.ProfileRow profile = repository.findProfile(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy hồ sơ"));
        return new VolunteerProfileViewResponse(
                profile.userId(),
                profile.role(),
                profile.fullName(),
                profile.email(),
                profile.phone(),
                profile.dob(),
                profile.status(),
                profile.avatarUrl(),
                profile.updatedAt(),
                profile.volunteer(),
                repository.findVolunteerFiles(userId),
                repository.findSupportRequests(userId, 30)
        );
    }

    @Transactional
    public VolunteerProfileViewResponse updateMyProfileView(String authorizationHeader, VolunteerProfileUpdateRequest request) {
        UUID userId = requireUserId(authorizationHeader);
        String email = normalizeEmail(request.email());
        String phone = normalizePhone(request.phone());
        if (email == null || phone == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Email và số điện thoại là bắt buộc");
        }
        if (request.skillsCodes() == null || request.skillsCodes().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Chọn ít nhất một kỹ năng");
        }
        if (request.areaCodes() == null || request.areaCodes().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Chọn ít nhất một khu vực");
        }
        assertUniqueIdentity(userId, email, phone);
        repository.updateBasicUser(userId, request.fullName().trim(), email, phone, request.dob());
        repository.updateVolunteerProfile(userId, request);
        return getMyProfileView(authorizationHeader);
    }

    private void assertUniqueIdentity(UUID userId, String email, String phone) {
        userRepository.findByEmail(email).ifPresent(found -> {
            if (!found.id().equals(userId)) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Email đã tồn tại");
            }
        });
        userRepository.findByPhone(phone).ifPresent(found -> {
            if (!found.id().equals(userId)) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Số điện thoại đã tồn tại");
            }
        });
    }

    private UUID requireUserId(String authorizationHeader) {
        String token = SecurityHeaderUtil.extractBearerToken(authorizationHeader);
        if (token == null) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Cần đăng nhập");
        try {
            return jwtService.validateAccessToken(token).userId();
        } catch (Exception ex) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Token không hợp lệ hoặc đã hết hạn");
        }
    }

    private String normalizeEmail(String value) {
        if (value == null || value.isBlank()) return null;
        return value.trim().toLowerCase(Locale.ROOT);
    }

    private String normalizePhone(String value) {
        if (value == null || value.isBlank()) return null;
        return value.trim();
    }
}
