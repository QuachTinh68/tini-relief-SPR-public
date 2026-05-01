package com.example.cuutro_backend.dtos.user;

import java.time.LocalDate;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record UpdateUserProfileRequest(
        @NotBlank(message = "Họ tên không được để trống")
        String fullName,

        @Email(message = "Email không hợp lệ")
        String email,

        @Pattern(
                regexp = "^$|^[0-9+\\s.-]{8,15}$",
                message = "Số điện thoại không hợp lệ"
        )
        String phone,

        LocalDate dob,
        String address
) {
}
