package com.example.cuutro_backend.services.auth;

import java.util.Locale;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.example.cuutro_backend.constants.Roles;
import com.example.cuutro_backend.dtos.auth.AuthResponse;
import com.example.cuutro_backend.dtos.auth.AuthUserResponse;
import com.example.cuutro_backend.dtos.auth.ForgotPasswordRequest;
import com.example.cuutro_backend.dtos.auth.LoginRequest;
import com.example.cuutro_backend.dtos.auth.RefreshTokenRequest;
import com.example.cuutro_backend.dtos.auth.ResetPasswordRequest;
import com.example.cuutro_backend.dtos.auth.RegisterRequest;
import com.example.cuutro_backend.repositories.UserRepository;
import com.example.cuutro_backend.repositories.UserRepository.AuthUserRow;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AuthService {
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final PasswordResetCodeService passwordResetCodeService;
    private final MailService mailService;

    public AuthResponse login(LoginRequest request) {
        AuthUserRow user = userRepository.findByEmail(request.email())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Email hoặc mật khẩu không đúng"));

        if (!passwordEncoder.matches(request.password(), user.passwordHash())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Email hoặc mật khẩu không đúng");
        }
        return buildAuthResponse(user, "Đăng nhập thành công");
    }

    public AuthResponse register(RegisterRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase(Locale.ROOT);
        String normalizedPhone = request.phone().trim();

        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email đã tồn tại");
        }

        if (userRepository.existsByPhone(normalizedPhone)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Số điện thoại đã tồn tại");
        }

        String passwordHash = passwordEncoder.encode(request.password());
        AuthUserRow user = userRepository.insert(request.fullName(), normalizedEmail, normalizedPhone, passwordHash);
        return buildAuthResponse(user, "Đăng ký tài khoản thành công");
    }

    public AuthResponse refresh(RefreshTokenRequest request) {
        JwtService.TokenPrincipal principal;
        try {
            principal = jwtService.validateRefreshToken(request.refreshToken());
        } catch (Exception ex) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Refresh token không hợp lệ");
        }

        AuthUserRow user = userRepository.findByEmail(principal.email())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Tài khoản không tồn tại"));
        return buildAuthResponse(user, "Làm mới token thành công");
    }

    public String forgotPassword(ForgotPasswordRequest request) {
        String email = request.email().trim().toLowerCase(Locale.ROOT);
        userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Email không tồn tại"));

        String code = passwordResetCodeService.issueCode(email);
        mailService.sendResetCode(email, code);

        return "Mã xác thực đã được gửi về email.";
    }

    public String resetPassword(ResetPasswordRequest request) {
        String email = request.email().trim().toLowerCase(Locale.ROOT);
        if (!passwordResetCodeService.verify(email, request.code())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Mã xác thực không hợp lệ hoặc đã hết hạn");
        }

        int affected = userRepository.updatePasswordByEmail(email, passwordEncoder.encode(request.newPassword()));
        passwordResetCodeService.consume(email);

        if (affected == 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Email không tồn tại");
        }

        return "Đặt lại mật khẩu thành công";
    }

    private AuthUserResponse toAuthUserResponse(AuthUserRow row) {
        return new AuthUserResponse(
                row.id(),
                row.fullName(),
                row.email(),
                row.phone(),
                row.role() == null || row.role().isBlank() ? Roles.USER : row.role(),
                row.avatarUrl()
        );
    }

    private AuthResponse buildAuthResponse(AuthUserRow user, String message) {
        String role = user.role() == null || user.role().isBlank() ? Roles.USER : user.role();
        String accessToken = jwtService.generateAccessToken(user.id(), user.email(), role);
        String refreshToken = jwtService.generateRefreshToken(user.id(), user.email(), role);

        return new AuthResponse(
                accessToken,
                jwtService.getAccessExpirationSeconds(),
                refreshToken,
                jwtService.getRefreshExpirationSeconds(),
                "Bearer",
                message,
                toAuthUserResponse(user)
        );
    }
}
