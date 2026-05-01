package com.example.cuutro_backend.dtos.volunteer;

import java.time.LocalDate;
import java.util.List;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record VolunteerProfileUpdateRequest(
        @NotBlank(message = "Họ tên là bắt buộc")
        String fullName,
        @Email(message = "Email không hợp lệ")
        String email,
        @Pattern(regexp = "^[0-9+\\s.-]{9,15}$", message = "Số điện thoại không hợp lệ")
        String phone,
        LocalDate dob,
        @NotBlank(message = "Địa chỉ hoạt động là bắt buộc")
        String addressText,
        String emergencyName,
        @Pattern(regexp = "^$|^[0-9+\\s.-]{9,15}$", message = "SĐT khẩn cấp không hợp lệ")
        String emergencyPhone,
        List<String> skillsCodes,
        String skillsOther,
        List<String> areaCodes,
        String areaOther,
        List<String> availableDays,
        List<String> availableSlots,
        String skillsNote,
        String areaNote,
        String experienceNote
) {
}
