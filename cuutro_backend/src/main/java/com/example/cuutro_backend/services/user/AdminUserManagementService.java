package com.example.cuutro_backend.services.user;

import java.security.SecureRandom;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.example.cuutro_backend.dtos.admin.users.AdminUserDtos;
import com.example.cuutro_backend.repositories.AdminUserReadJdbcRepository;
import com.example.cuutro_backend.repositories.AdminUserWriteJdbcRepository;
import com.example.cuutro_backend.services.auth.JwtService;
import com.example.cuutro_backend.utils.SecurityHeaderUtil;
import com.fasterxml.jackson.databind.ObjectMapper;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AdminUserManagementService {
    private static final Set<String> ROLES = Set.of("USER", "VOLUNTEER", "ADMIN");
    private static final Set<String> STATUS = Set.of("ACTIVE", "SUSPENDED", "DELETED");
    private static final Set<String> VERIFY = Set.of("PENDING", "VERIFIED", "NEED_MORE_INFO", "REJECTED");
    private static final Set<String> AVAILABLE = Set.of("AVAILABLE", "BUSY", "OFFLINE", "ON_MISSION", "SUSPENDED");
    private static final String CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789@#$%";
    private static final SecureRandom RANDOM = new SecureRandom();

    private final AdminUserReadJdbcRepository readRepository;
    private final AdminUserWriteJdbcRepository writeRepository;
    private final PasswordEncoder passwordEncoder;
    private final ObjectMapper objectMapper;
    private final JwtService jwtService;

    public AdminUserDtos.ListResponse list(String role, String status, String verify, String q, int page, int size) {
        int safePage = Math.max(0, page);
        int safeSize = Math.max(1, Math.min(size, 50));
        String roleCode = pickFilter(role, ROLES);
        String statusCode = pickFilter(status, STATUS);
        String verifyCode = pickVerifyFilter(verify);
        String keyword = q == null ? "" : q.trim();
        return new AdminUserDtos.ListResponse(
                readRepository.queryStats(),
                readRepository.queryList(roleCode, statusCode, verifyCode, keyword, safePage, safeSize),
                readRepository.countList(roleCode, statusCode, verifyCode, keyword),
                safePage,
                safeSize
        );
    }

    public AdminUserDtos.DetailResponse detail(UUID userId) {
        AdminUserDtos.DetailResponse base = readRepository.findDetail(userId);
        if (base == null) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy tài khoản");
        return enrich(base);
    }

    @Transactional
    public AdminUserDtos.DetailResponse create(AdminUserDtos.UpsertRequest request, String authorizationHeader) {
        if (request == null) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Dữ liệu không hợp lệ");
        String fullName = required(request.fullName(), "Vui lòng nhập họ tên");
        String email = normalizeEmail(request.email());
        String phone = normalizePhone(request.phone());
        if (email == null && phone == null) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cần email hoặc số điện thoại");
        assertUniqueIdentity(email, phone, null);
        String role = pickRequired(request.role(), ROLES, "Vai trò không hợp lệ");
        String status = pickRequired(request.status(), STATUS, "Trạng thái không hợp lệ");
        String rawPassword = (request.systemPassword() == null || request.systemPassword().isBlank()) ? randomPassword() : request.systemPassword().trim();
        UUID userId = writeRepository.insertUser(fullName, email, phone, passwordEncoder.encode(rawPassword), request.dob(), safe(request.addressText()), status);
        writeRepository.upsertRole(userId, role);
        if ("VOLUNTEER".equals(role)) upsertVolunteer(userId, request.dob(), request.addressText(), request.volunteer(), null);
        writeRepository.insertAudit("USER_ACCOUNT", userId, "ADMIN_CREATE_ACCOUNT", actorId(authorizationHeader), toAuditJson("note", request.notes()));
        return detail(userId);
    }

    @Transactional
    public AdminUserDtos.DetailResponse update(UUID userId, AdminUserDtos.UpsertRequest request, String authorizationHeader) {
        if (request == null) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Dữ liệu không hợp lệ");
        AdminUserDtos.DetailResponse current = detail(userId);
        String fullName = request.fullName() == null ? current.fullName() : required(request.fullName(), "Vui lòng nhập họ tên");
        String email = request.email() == null ? current.email() : normalizeEmail(request.email());
        String phone = request.phone() == null ? current.phone() : normalizePhone(request.phone());
        if (email == null && phone == null) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cần email hoặc số điện thoại");
        assertUniqueIdentity(email, phone, userId);
        String role = request.role() == null ? current.role() : pickRequired(request.role(), ROLES, "Vai trò không hợp lệ");
        String status = request.status() == null ? current.status() : pickRequired(request.status(), STATUS, "Trạng thái không hợp lệ");
        String addressText = request.addressText() == null ? safe(current.addressText()) : safe(request.addressText());
        int updated = writeRepository.updateUser(userId, fullName, email, phone, request.dob() == null ? current.dob() : request.dob(), addressText, status);
        if (updated <= 0) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy tài khoản để cập nhật");
        writeRepository.upsertRole(userId, role);
        if ("VOLUNTEER".equals(role)) {
            upsertVolunteer(userId, request.dob() == null ? current.dob() : request.dob(), request.addressText(), request.volunteer(), current.volunteerProfile());
        }
        writeRepository.insertAudit("USER_ACCOUNT", userId, "ADMIN_UPDATE_ACCOUNT", actorId(authorizationHeader), toAuditJson("note", request.notes()));
        return detail(userId);
    }

    @Transactional
    public AdminUserDtos.DetailResponse updateStatus(UUID userId, AdminUserDtos.UpdateStatusRequest request, String authorizationHeader) {
        String status = pickRequired(request == null ? null : request.status(), STATUS, "Trạng thái không hợp lệ");
        int updated = writeRepository.updateStatus(userId, status);
        if (updated <= 0) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy tài khoản");
        String reason = request == null ? "" : safe(request.reason());
        writeRepository.insertAudit("USER_ACCOUNT", userId, "ADMIN_UPDATE_STATUS", actorId(authorizationHeader), toAuditJson("reason", reason, "status", status));
        return detail(userId);
    }

    @Transactional
    public AdminUserDtos.DetailResponse verifyVolunteer(UUID userId, AdminUserDtos.VerifyVolunteerRequest request, String authorizationHeader) {
        if (!writeRepository.hasVolunteerProfile(userId)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Tài khoản chưa có hồ sơ tình nguyện viên");
        }
        AdminUserDtos.DetailResponse current = detail(userId);
        String verified = request == null ? null : request.verifiedStatus();
        String available = request == null ? null : request.availableStatus();
        String verifiedCode = verified == null ? current.volunteerProfile().verifiedStatus() : pickRequired(verified, VERIFY, "Trạng thái xác minh không hợp lệ");
        String availableCode = available == null ? current.volunteerProfile().availableStatus() : pickRequired(available, AVAILABLE, "Trạng thái sẵn sàng không hợp lệ");
        writeRepository.updateVolunteerVerification(userId, verifiedCode, availableCode);
        writeRepository.insertAudit("USER_ACCOUNT", userId, "ADMIN_VERIFY_VOLUNTEER", actorId(authorizationHeader), toAuditJson("note", request == null ? "" : safe(request.note())));
        return detail(userId);
    }

    private AdminUserDtos.DetailResponse enrich(AdminUserDtos.DetailResponse base) {
        return new AdminUserDtos.DetailResponse(
                base.id(), base.code(), base.fullName(), base.email(), base.phone(), base.role(), base.status(), base.dob(),
                base.addressText(), base.notes(), base.createdAt(), base.updatedAt(), base.activityStats(), base.volunteerProfile(),
                readRepository.findVolunteerFiles(base.id()), readRepository.findSupportRequests(base.id(), 30)
        );
    }

    private void upsertVolunteer(UUID userId, java.time.LocalDate dob, String addressText, AdminUserDtos.VolunteerUpsert request, AdminUserDtos.VolunteerProfile current) {
        String verified = request == null ? (current == null ? "PENDING" : current.verifiedStatus()) : pickRequired(request.verifiedStatus(), VERIFY, "Trạng thái xác minh không hợp lệ");
        String available = request == null ? (current == null ? "AVAILABLE" : current.availableStatus()) : pickRequired(request.availableStatus(), AVAILABLE, "Trạng thái sẵn sàng không hợp lệ");
        writeRepository.upsertVolunteerProfile(
                userId, dob, safe(addressText), verified, available,
                request == null ? null : safe(request.cccdNumber()),
                request == null ? null : safe(request.driverLicenseNo()),
                request == null ? null : safe(request.emergencyName()),
                request == null ? null : safe(request.emergencyPhone()),
                request == null ? null : safe(request.skillsNote()),
                request == null ? null : safe(request.areaNote()),
                request == null ? List.of() : request.skillsCodes(),
                request == null ? List.of() : request.areaCodes()
        );
    }

    private void assertUniqueIdentity(String email, String phone, UUID excludedUserId) {
        if (writeRepository.existsByEmailExceptUser(email, excludedUserId)) throw new ResponseStatusException(HttpStatus.CONFLICT, "Email đã tồn tại");
        if (writeRepository.existsByPhoneExceptUser(phone, excludedUserId)) throw new ResponseStatusException(HttpStatus.CONFLICT, "Số điện thoại đã tồn tại");
    }

    private UUID actorId(String authorizationHeader) {
        String token = SecurityHeaderUtil.extractBearerToken(authorizationHeader);
        if (token == null) return null;
        try { return jwtService.validateAccessToken(token).userId(); } catch (Exception ex) { return null; }
    }

    private String pickFilter(String value, Set<String> allowed) {
        String code = normalizeCode(value);
        return code.isBlank() || "ALL".equals(code) ? "" : (allowed.contains(code) ? code : "");
    }
    private String pickVerifyFilter(String value) {
        String code = normalizeCode(value);
        if (code.isBlank() || "ALL".equals(code)) return "";
        return ("NONE".equals(code) || VERIFY.contains(code)) ? code : "";
    }
    private String pickRequired(String value, Set<String> allowed, String message) {
        String code = normalizeCode(value);
        if (!allowed.contains(code)) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, message);
        return code;
    }
    private String required(String value, String message) {
        String out = safe(value);
        if (out.isBlank()) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, message);
        return out;
    }
    private String normalizeCode(String value) { return value == null ? "" : value.trim().toUpperCase(Locale.ROOT); }
    private String normalizeEmail(String value) { String v = safe(value).toLowerCase(Locale.ROOT); return v.isBlank() ? null : v; }
    private String normalizePhone(String value) { String v = safe(value); return v.isBlank() ? null : v; }
    private String safe(String value) { return value == null ? "" : value.trim(); }

    private String randomPassword() {
        StringBuilder out = new StringBuilder();
        for (int i = 0; i < 10; i++) out.append(CHARS.charAt(RANDOM.nextInt(CHARS.length())));
        return out.toString();
    }

    private String toAuditJson(String... kvPairs) {
        LinkedHashMap<String, String> map = new LinkedHashMap<>();
        for (int i = 0; i + 1 < kvPairs.length; i += 2) map.put(kvPairs[i], kvPairs[i + 1] == null ? "" : kvPairs[i + 1]);
        try { return objectMapper.writeValueAsString(map); } catch (Exception ex) { return "{}"; }
    }
}
