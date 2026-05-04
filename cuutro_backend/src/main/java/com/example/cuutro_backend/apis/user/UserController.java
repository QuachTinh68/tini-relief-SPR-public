package com.example.cuutro_backend.apis.user;

import org.springframework.http.HttpStatus;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.example.cuutro_backend.dtos.user.UpdateUserProfileRequest;
import com.example.cuutro_backend.dtos.user.UserProfileResponse;
import com.example.cuutro_backend.dtos.user.ChangePasswordRequest;
import com.example.cuutro_backend.services.user.UserService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@Validated
@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {
    private final UserService userService;

    @GetMapping("/me")
    public UserProfileResponse me(
            @RequestHeader(value = "Authorization", required = false) String authorization
    ) {
        return userService.getMyProfile(authorization);
    }

    @PatchMapping("/me")
    public UserProfileResponse updateMe(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @Valid @RequestBody UpdateUserProfileRequest request
    ) {
        return userService.updateMyProfile(authorization, request);
    }

    @PostMapping("/me/avatar")
    public UserProfileResponse updateAvatar(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @RequestParam("file") MultipartFile file
    ) {
        return userService.updateMyAvatar(authorization, file);
    }

    @PostMapping("/me/change-password")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void changePassword(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @Valid @RequestBody ChangePasswordRequest request
    ) {
        userService.changeMyPassword(authorization, request);
    }
}
