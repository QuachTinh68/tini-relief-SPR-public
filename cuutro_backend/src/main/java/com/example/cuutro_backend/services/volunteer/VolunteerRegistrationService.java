package com.example.cuutro_backend.services.volunteer;

import java.time.LocalDate;
import java.time.Period;
import java.util.List;
import java.util.Locale;
import java.util.UUID;
import java.util.regex.Pattern;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import com.example.cuutro_backend.constants.Roles;
import com.example.cuutro_backend.dtos.auth.AuthResponse;
import com.example.cuutro_backend.dtos.auth.AuthUserResponse;
import com.example.cuutro_backend.dtos.volunteer.VolunteerProfileResponse;
import com.example.cuutro_backend.dtos.volunteer.VolunteerRegistrationRequest;
import com.example.cuutro_backend.repositories.UserRepository;
import com.example.cuutro_backend.repositories.volunteer.VolunteerJdbcRepository;
import com.example.cuutro_backend.services.auth.JwtService;
import com.example.cuutro_backend.services.volunteer.VolunteerFileStorageService.StoredFile;
import com.example.cuutro_backend.utils.SecurityHeaderUtil;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class VolunteerRegistrationService {

    private static final Pattern PHONE = Pattern.compile("^[0-9+\\s.-]{9,15}$");

    private final UserRepository userRepository;
    private final VolunteerJdbcRepository volunteerJdbcRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final VolunteerFileStorageService volunteerFileStorageService;

    @Transactional
    public AuthResponse register(
            VolunteerRegistrationRequest request,
            VolunteerMultipartFiles files,
            String authorizationHeader
    ) {
        validateBusinessRules(request);

        String email = normalizeEmail(request.email());
        String phone = normalizePhone(request.phone());
        UUID authUserId = extractUserId(authorizationHeader);

        UUID userId;
        String finalEmail = email;
        String finalPhone = phone;
        String finalName = request.fullName();
        if (authUserId != null) {
            UserRepository.AuthUserRow current = userRepository.findById(authUserId)
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Tài khoản không tồn tại"));
            if (isAdminRole(current.role())) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Tài khoản Admin không thể đăng ký làm tình nguyện viên");
            }

            if (finalEmail == null) finalEmail = normalizeEmail(current.email());
            if (finalPhone == null) finalPhone = normalizePhone(current.phone());
            if ((finalEmail == null || finalEmail.isBlank()) && (finalPhone == null || finalPhone.isBlank())) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cần ít nhất email hoặc số điện thoại");
            }
            if (finalName == null || finalName.isBlank()) {
                finalName = current.fullName();
            }
            assertEmailPhoneNotUsedByOther(authUserId, finalEmail, finalPhone);
            volunteerJdbcRepository.updateExistingUserForVolunteer(
                    authUserId,
                    finalName,
                    finalEmail,
                    finalPhone,
                    request.dob()
            );
            volunteerJdbcRepository.upsertVolunteerRole(authUserId);
            userId = authUserId;
        } else {
            if (finalEmail != null && userRepository.existsByEmail(finalEmail)) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Email đã tồn tại");
            }
            if (finalPhone != null && userRepository.existsByPhone(finalPhone)) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Số điện thoại đã tồn tại");
            }

            String rawPassword = request.password() != null ? request.password().trim() : "";
            if (rawPassword.isEmpty()) {
                rawPassword = UUID.randomUUID().toString().replace("-", "")
                        + UUID.randomUUID().toString().replace("-", "");
            }
            String hash = passwordEncoder.encode(rawPassword);
            userId = volunteerJdbcRepository.insertVolunteerUser(
                    finalName,
                    finalEmail,
                    finalPhone,
                    hash,
                    request.dob()
            );
        }
        volunteerJdbcRepository.upsertVolunteerProfile(userId, request);
        persistFiles(userId, files);

        String role = Roles.VOLUNTEER;
        String jwtSubjectEmail = finalEmail != null ? finalEmail : (finalPhone != null ? finalPhone : "");
        String access = jwtService.generateAccessToken(userId, jwtSubjectEmail, role);
        String refresh = jwtService.generateRefreshToken(userId, jwtSubjectEmail, role);
        AuthUserResponse user = new AuthUserResponse(userId, finalName, finalEmail, finalPhone, role, null);
        return new AuthResponse(
                access,
                jwtService.getAccessExpirationSeconds(),
                refresh,
                jwtService.getRefreshExpirationSeconds(),
                "Bearer",
                "Đăng ký tình nguyện viên thành công",
                user
        );
    }

    public VolunteerProfileResponse me(String authorizationHeader) {
        UUID userId = requireUserId(authorizationHeader);
        return volunteerJdbcRepository.findProfile(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Chưa có hồ sơ tình nguyện"));
    }

    private void persistFiles(UUID userId, VolunteerMultipartFiles files) {
        if (files == null) return;
        storeOne(userId, files.cccdFront(), "CCCD_FRONT", "VOLUNTEER_CCCD_FRONT");
        storeOne(userId, files.cccdBack(), "CCCD_BACK", "VOLUNTEER_CCCD_BACK");
        storeOne(userId, files.driverLicense(), "GPLX", "VOLUNTEER_GPLX");
        List<MultipartFile> certs = files.certificates();
        if (certs != null) {
            int i = 0;
            for (MultipartFile f : certs) {
                if (f == null || f.isEmpty()) continue;
                StoredFile sf = volunteerFileStorageService.store(userId, "CERT_" + (i++), f);
                UUID aid = UUID.randomUUID();
                volunteerJdbcRepository.insertAttachmentRow(
                        aid, userId, sf.fileUrl(), sf.mimeType(), sf.fileSize(),
                        sf.originalName(), sf.fileExt(), sf.storageKey(), "VOLUNTEER_CERT"
                );
                volunteerJdbcRepository.linkAttachment("volunteer_user", userId, aid);
            }
        }
    }

    private void storeOne(UUID userId, MultipartFile file, String slot, String type) {
        if (file == null || file.isEmpty()) return;
        StoredFile sf = volunteerFileStorageService.store(userId, slot, file);
        UUID aid = UUID.randomUUID();
        volunteerJdbcRepository.insertAttachmentRow(
                aid, userId, sf.fileUrl(), sf.mimeType(), sf.fileSize(),
                sf.originalName(), sf.fileExt(), sf.storageKey(), type
        );
        volunteerJdbcRepository.linkAttachment("volunteer_user", userId, aid);
    }

    private void validateBusinessRules(VolunteerRegistrationRequest r) {
        if (r.dob() != null && Period.between(r.dob(), LocalDate.now()).getYears() < 18) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Tình nguyện viên cần đủ 18 tuổi");
        }
        if (r.phone() != null && !r.phone().isBlank() && !PHONE.matcher(r.phone().trim()).matches()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Số điện thoại không hợp lệ");
        }
        if (r.emergencyPhone() != null && !PHONE.matcher(r.emergencyPhone().trim()).matches()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "SĐT khẩn cấp không hợp lệ");
        }
        List<String> skills = r.skills() == null ? List.of() : r.skills();
        if (skills.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Chọn ít nhất một kỹ năng");
        }
        List<String> areas = r.area() == null ? List.of() : r.area();
        if (areas.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Chọn ít nhất một khu vực");
        }
        if (skills.contains("OTHER") && (r.skillsOther() == null || r.skillsOther().isBlank())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Nhập kỹ năng khác");
        }
        if (areas.contains("Khác") && (r.areaOther() == null || r.areaOther().isBlank())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Nhập khu vực khác");
        }
        List<String> days = r.availableDays() == null ? List.of() : r.availableDays();
        List<String> slots = r.availableSlots() == null ? List.of() : r.availableSlots();
        if (days.isEmpty() || slots.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Chọn lịch rảnh và khung giờ");
        }
        if (!Boolean.TRUE.equals(r.consentTruth()) || !Boolean.TRUE.equals(r.consentSafety())
                || !Boolean.TRUE.equals(r.consentPrivacy()) || !Boolean.TRUE.equals(r.consentContact())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cần đồng ý đầy đủ cam kết");
        }
        if (r.driverLicenseClass() != null && !"NO".equalsIgnoreCase(r.driverLicenseClass().trim())
                && (r.driverLicenseNo() == null || r.driverLicenseNo().isBlank())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Nhập số GPLX khi có giấy phép");
        }
    }

    private static String normalizeEmail(String email) {
        if (email == null || email.isBlank()) return null;
        return email.trim().toLowerCase(Locale.ROOT);
    }

    private static String normalizePhone(String phone) {
        if (phone == null || phone.isBlank()) return null;
        return phone.trim();
    }

    private void assertEmailPhoneNotUsedByOther(UUID currentUserId, String email, String phone) {
        if (email != null) {
            userRepository.findByEmail(email).ifPresent(found -> {
                if (!found.id().equals(currentUserId)) {
                    throw new ResponseStatusException(HttpStatus.CONFLICT, "Email đã tồn tại");
                }
            });
        }
        if (phone != null) {
            userRepository.findByPhone(phone).ifPresent(found -> {
                if (!found.id().equals(currentUserId)) {
                    throw new ResponseStatusException(HttpStatus.CONFLICT, "Số điện thoại đã tồn tại");
                }
            });
        }
    }

    private static boolean isAdminRole(String role) {
        if (role == null) return false;
        String normalized = role.trim().toUpperCase(Locale.ROOT);
        return Roles.ADMIN.equals(normalized) || "ROLE_ADMIN".equals(normalized);
    }

    private UUID extractUserId(String authorizationHeader) {
        String token = SecurityHeaderUtil.extractBearerToken(authorizationHeader);
        if (token == null) return null;
        try {
            return jwtService.validateAccessToken(token).userId();
        } catch (Exception ex) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Token không hợp lệ");
        }
    }

    private UUID requireUserId(String authorizationHeader) {
        UUID userId = extractUserId(authorizationHeader);
        if (userId == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Cần đăng nhập");
        }
        return userId;
    }

    public record VolunteerMultipartFiles(
            MultipartFile cccdFront,
            MultipartFile cccdBack,
            MultipartFile driverLicense,
            List<MultipartFile> certificates
    ) {
    }
}
