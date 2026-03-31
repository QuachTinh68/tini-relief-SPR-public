package com.example.cuutro_backend.dtos.auth;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RegisterRequest(
        @NotBlank(message = "Họ tên là bắt buộc")
        String fullName,
        @NotBlank(message = "Email là bắt buộc")
        @Email(message = "Email không hợp lệ")
        String email,
        @NotBlank(message = "Số điện thoại là bắt buộc")
        String phone,
        @NotBlank(message = "Mật khẩu là bắt buộc")
        @Size(min = 6, message = "Mật khẩu tối thiểu 6 ký tự")
        String password
) {
}
