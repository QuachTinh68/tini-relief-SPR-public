package com.example.cuutro_backend.dtos.auth;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record ResetPasswordRequest(
        @NotBlank(message = "Email là bắt buộc")
        @Email(message = "Email không hợp lệ")
        String email,
        @NotBlank(message = "Mã xác thực là bắt buộc")
        @Pattern(regexp = "^\\d{6}$", message = "Mã xác thực phải gồm 6 chữ số")
        String code,
        @NotBlank(message = "Mật khẩu mới là bắt buộc")
        @Size(min = 6, message = "Mật khẩu tối thiểu 6 ký tự")
        String newPassword
) {
}
