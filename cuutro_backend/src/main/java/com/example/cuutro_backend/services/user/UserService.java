package com.example.cuutro_backend.services.user;

import java.util.Locale;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.example.cuutro_backend.dtos.user.ChangePasswordRequest;
import com.example.cuutro_backend.dtos.user.UpdateUserProfileRequest;
import com.example.cuutro_backend.dtos.user.UserProfileResponse;
import com.example.cuutro_backend.repositories.UserRepository;
import com.example.cuutro_backend.repositories.UserProfileJdbcRepository;
import com.example.cuutro_backend.services.auth.JwtService;
import com.example.cuutro_backend.utils.SecurityHeaderUtil;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class UserService {
    private final UserProfileJdbcRepository userProfileJdbcRepository;
    private final UserRepository userRepository;
    private final JwtService jwtService;
    private final PasswordEncoder passwordEncoder;
    private final UserAvatarStorageService userAvatarStorageService;

    public UserProfileResponse getMyProfile(String authorizationHeader) {
        UUID userId = requireUserId(authorizationHeader);
        return userProfileJdbcRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy hồ sơ người dùng"));
    }

    @Transactional
    public UserProfileResponse updateMyProfile(String authorizationHeader, UpdateUserProfileRequest request) {
        UUID userId = requireUserId(authorizationHeader);

        UserProfileResponse current = userProfileJdbcRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy hồ sơ người dùng"));

        String nextEmail = normalizeEmail(request.email());
        String nextPhone = normalizePhone(request.phone());
        String nextName = normalizeText(request.fullName());
        String nextAddress = normalizeText(request.address());
        String nextDob = request.dob() == null ? null : request.dob().toString();

        if ((nextEmail == null || nextEmail.isBlank()) && (nextPhone == null || nextPhone.isBlank())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cần ít nhất email hoặc số điện thoại");
        }
        if (nextName == null || nextName.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Họ tên không được để trống");
        }

        userProfileJdbcRepository.findUserIdByEmail(nextEmail).ifPresent(foundId -> {
            if (!foundId.equals(userId)) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Email đã tồn tại");
            }
        });
        userProfileJdbcRepository.findUserIdByPhone(nextPhone).ifPresent(foundId -> {
            if (!foundId.equals(userId)) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Số điện thoại đã tồn tại");
            }
        });

        userProfileJdbcRepository.updateBasicProfile(
                userId,
                nextName,
                nextEmail,
                nextPhone,
                nextDob,
                nextAddress == null ? current.address() : nextAddress
        );
        return userProfileJdbcRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy hồ sơ sau cập nhật"));
    }

    @Transactional
    public UserProfileResponse updateMyAvatar(String authorizationHeader, org.springframework.web.multipart.MultipartFile file) {
        UUID userId = requireUserId(authorizationHeader);
        userProfileJdbcRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy hồ sơ người dùng"));

        String avatarUrl = userAvatarStorageService.store(userId, file);
        userProfileJdbcRepository.updateAvatarUrl(userId, avatarUrl);
        return userProfileJdbcRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy hồ sơ sau cập nhật avatar"));
    }

    @Transactional
    public void changeMyPassword(String authorizationHeader, ChangePasswordRequest request) {
        UUID userId = requireUserId(authorizationHeader);
        UserRepository.AuthUserRow user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy tài khoản"));

        if (!passwordEncoder.matches(request.currentPassword(), user.passwordHash())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Mật khẩu hiện tại không đúng");
        }
        if (passwordEncoder.matches(request.newPassword(), user.passwordHash())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Mật khẩu mới không được trùng mật khẩu cũ");
        }

        int updated = userRepository.updatePasswordById(userId, passwordEncoder.encode(request.newPassword()));
        if (updated <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Không thể đổi mật khẩu");
        }
    }

    private UUID requireUserId(String authorizationHeader) {
        String token = SecurityHeaderUtil.extractBearerToken(authorizationHeader);
        if (token == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Cần đăng nhập");
        }
        try {
            return jwtService.validateAccessToken(token).userId();
        } catch (Exception ex) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Token không hợp lệ hoặc đã hết hạn");
        }
    }

    private String normalizeEmail(String email) {
        if (email == null) return null;
        String value = email.trim().toLowerCase(Locale.ROOT);
        return value.isEmpty() ? null : value;
    }

    private String normalizePhone(String phone) {
        if (phone == null) return null;
        String value = phone.trim();
        return value.isEmpty() ? null : value;
    }

    private String normalizeText(String value) {
        if (value == null) return null;
        String next = value.trim();
        return next.isEmpty() ? null : next;
    }
}
