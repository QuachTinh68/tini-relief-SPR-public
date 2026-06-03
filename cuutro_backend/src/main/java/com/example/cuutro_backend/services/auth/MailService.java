package com.example.cuutro_backend.services.auth;

import java.util.List;

import org.springframework.core.io.ByteArrayResource;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.mail.MailAuthenticationException;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import jakarta.mail.internet.MimeMessage;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class MailService {
    private final JavaMailSender mailSender;

    @Value("${app.mail.from:}")
    private String fromEmail;
    @Value("${spring.mail.username:}")
    private String mailUsername;
    @Value("${spring.mail.password:}")
    private String mailPassword;

    public void sendResetCode(String recipientEmail, String code) {
        // Fallback: nếu config YAML chưa inject đúng lúc chạy (do env thay đổi), thử đọc lại từ biến môi trường process.
        String resolvedUsername = firstNonBlank(mailUsername, System.getenv("MAIL_USERNAME"));
        String resolvedPassword = firstNonBlank(mailPassword, System.getenv("MAIL_PASSWORD"));

        boolean hasUser = resolvedUsername != null && !resolvedUsername.isBlank();
        boolean hasPass = resolvedPassword != null && !resolvedPassword.isBlank();

        if (!hasUser || !hasPass) {
            String msg;
            if (!hasUser && !hasPass) {
                msg = "Hệ thống email chưa được cấu hình (thiếu MAIL_USERNAME và MAIL_PASSWORD).";
            } else if (!hasUser) {
                msg = "Hệ thống email chưa được cấu hình (thiếu MAIL_USERNAME).";
            } else {
                msg = "Hệ thống email chưa được cấu hình (thiếu MAIL_PASSWORD).";
            }
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, msg);
        }

        SimpleMailMessage message = new SimpleMailMessage();
        if (fromEmail != null && !fromEmail.isBlank()) {
            message.setFrom(fromEmail);
        }
        message.setTo(recipientEmail);
        message.setSubject("Mã đặt lại mật khẩu");
        message.setText("""
                Xin chào,

                Mã xác thực đặt lại mật khẩu của bạn là: %s
                Mã có hiệu lực trong 10 phút.

                Nếu bạn không yêu cầu thao tác này, vui lòng bỏ qua email.
                """.formatted(code));

        try {
            mailSender.send(message);
        } catch (MailAuthenticationException ex) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Xác thực tài khoản gửi mail thất bại. Vui lòng kiểm tra MAIL_USERNAME/MAIL_PASSWORD."
            );
        } catch (MailException ex) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Không thể gửi email lúc này. Vui lòng thử lại sau."
            );
        }
    }

    /**
     * Gửi email dạng text thuần (nội dung nội bộ / thông báo chiến dịch).
     */
    public void sendPlainText(String recipientEmail, String subject, String body) {
        String resolvedUsername = firstNonBlank(mailUsername, System.getenv("MAIL_USERNAME"));
        String resolvedPassword = firstNonBlank(mailPassword, System.getenv("MAIL_PASSWORD"));

        boolean hasUser = resolvedUsername != null && !resolvedUsername.isBlank();
        boolean hasPass = resolvedPassword != null && !resolvedPassword.isBlank();

        if (!hasUser || !hasPass) {
            String msg;
            if (!hasUser && !hasPass) {
                msg = "Hệ thống email chưa được cấu hình (thiếu MAIL_USERNAME và MAIL_PASSWORD).";
            } else if (!hasUser) {
                msg = "Hệ thống email chưa được cấu hình (thiếu MAIL_USERNAME).";
            } else {
                msg = "Hệ thống email chưa được cấu hình (thiếu MAIL_PASSWORD).";
            }
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, msg);
        }

        SimpleMailMessage message = new SimpleMailMessage();
        if (fromEmail != null && !fromEmail.isBlank()) {
            message.setFrom(fromEmail);
        }
        message.setTo(recipientEmail);
        message.setSubject(subject);
        message.setText(body);

        try {
            mailSender.send(message);
        } catch (MailAuthenticationException ex) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Xác thực tài khoản gửi mail thất bại. Vui lòng kiểm tra MAIL_USERNAME/MAIL_PASSWORD."
            );
        } catch (MailException ex) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Không thể gửi email lúc này. Vui lòng thử lại sau."
            );
        }
    }

    public void sendHtml(String recipientEmail, String subject, String htmlBody, String textBody) {
        sendHtml(recipientEmail, subject, htmlBody, textBody, List.of());
    }

    public void sendHtml(
            String recipientEmail,
            String subject,
            String htmlBody,
            String textBody,
            List<InlineMailResource> inlineResources
    ) {
        ensureMailConfigured();

        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            if (fromEmail != null && !fromEmail.isBlank()) {
                helper.setFrom(fromEmail);
            }
            helper.setTo(recipientEmail);
            helper.setSubject(subject);
            helper.setText(textBody, htmlBody);
            for (InlineMailResource resource : inlineResources == null ? List.<InlineMailResource>of() : inlineResources) {
                if (resource == null || resource.contentId() == null || resource.contentId().isBlank() || resource.data() == null || resource.data().length == 0) {
                    continue;
                }
                String mimeType = resource.mimeType() == null || resource.mimeType().isBlank() ? "application/octet-stream" : resource.mimeType();
                helper.addInline(resource.contentId(), new ByteArrayResource(resource.data()), mimeType);
            }
            mailSender.send(message);
        } catch (MailAuthenticationException ex) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Xác thực tài khoản gửi mail thất bại. Vui lòng kiểm tra MAIL_USERNAME/MAIL_PASSWORD."
            );
        } catch (Exception ex) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Không thể gửi email lúc này. Vui lòng thử lại sau."
            );
        }
    }

    private void ensureMailConfigured() {
        String resolvedUsername = firstNonBlank(mailUsername, System.getenv("MAIL_USERNAME"));
        String resolvedPassword = firstNonBlank(mailPassword, System.getenv("MAIL_PASSWORD"));

        boolean hasUser = resolvedUsername != null && !resolvedUsername.isBlank();
        boolean hasPass = resolvedPassword != null && !resolvedPassword.isBlank();

        if (!hasUser || !hasPass) {
            String msg;
            if (!hasUser && !hasPass) {
                msg = "Hệ thống email chưa được cấu hình (thiếu MAIL_USERNAME và MAIL_PASSWORD).";
            } else if (!hasUser) {
                msg = "Hệ thống email chưa được cấu hình (thiếu MAIL_USERNAME).";
            } else {
                msg = "Hệ thống email chưa được cấu hình (thiếu MAIL_PASSWORD).";
            }
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, msg);
        }
    }

    private String firstNonBlank(String a, String b) {
        if (a != null && !a.isBlank()) return a;
        if (b != null && !b.isBlank()) return b;
        return null;
    }

    public record InlineMailResource(String contentId, byte[] data, String mimeType) {
    }
}
