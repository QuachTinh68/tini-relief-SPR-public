package com.example.cuutro_backend.dtos.volunteer;

import java.time.LocalDate;
import java.util.List;

import com.fasterxml.jackson.annotation.JsonInclude;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

/**
 * Payload JSON (multipart part {@code payload}) khi đăng ký TNV — khớp form React & volunteer_profile (v15.sql).
 */
@JsonInclude(JsonInclude.Include.NON_NULL)
public record VolunteerRegistrationRequest(
        @NotBlank(message = "Họ tên là bắt buộc") String fullName,
        String email,
        String phone,
        /** Để trống: máy chủ tạo mật khẩu ngẫu nhiên (client không còn thu thập). */
        String password,
        @NotNull(message = "Ngày sinh là bắt buộc") LocalDate dob,
        @NotBlank(message = "Địa chỉ là bắt buộc") String addressText,
        @NotBlank(message = "CCCD là bắt buộc")
        @Pattern(regexp = "^\\d{12}$", message = "CCCD cần đúng 12 chữ số")
        String cccdNumber,
        @NotBlank(message = "Hạng GPLX là bắt buộc") String driverLicenseClass,
        String driverLicenseNo,
        @NotBlank(message = "Liên hệ khẩn cấp là bắt buộc") String emergencyName,
        @NotBlank(message = "SĐT khẩn cấp là bắt buộc") String emergencyPhone,
        List<String> skills,
        String skillsOther,
        String skillsNote,
        List<String> area,
        String areaOther,
        String areaNote,
        @NotBlank(message = "Trạng thái sẵn sàng là bắt buộc") String availableStatus,
        List<String> availableDays,
        List<String> availableSlots,
        String preferredShift,
        String experienceNote,
        Boolean consentTruth,
        Boolean consentSafety,
        Boolean consentPrivacy,
        Boolean consentContact
) {
    @AssertTrue(message = "Cần ít nhất email hoặc số điện thoại")
    public boolean isContactPresent() {
        boolean hasEmail = email != null && !email.trim().isEmpty();
        boolean hasPhone = phone != null && !phone.trim().isEmpty();
        return hasEmail || hasPhone;
    }
}
