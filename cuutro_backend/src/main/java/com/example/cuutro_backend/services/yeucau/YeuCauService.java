package com.example.cuutro_backend.services.yeucau;

import java.util.List;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.example.cuutro_backend.dtos.yeucau.CreateReliefRequestRequest;
import com.example.cuutro_backend.dtos.yeucau.ReliefRequestListItemResponse;
import com.example.cuutro_backend.dtos.yeucau.ReliefRequestResponse;
import com.example.cuutro_backend.repositories.YeuCauRepository;
import com.example.cuutro_backend.services.auth.JwtService;
import com.example.cuutro_backend.utils.SecurityHeaderUtil;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class YeuCauService {
    private final YeuCauRepository yeuCauRepository;
    private final JwtService jwtService;

    public ReliefRequestResponse create(String authorizationHeader, CreateReliefRequestRequest request) {
        UUID userId = requireUserId(authorizationHeader);
        UUID requestId = yeuCauRepository.create(userId, request);
        ReliefRequestResponse response = yeuCauRepository.findByIdForRequester(userId, requestId);
        if (response == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy yêu cầu sau khi tạo");
        }
        return response;
    }

    public List<ReliefRequestListItemResponse> findMine(String authorizationHeader) {
        UUID userId = requireUserId(authorizationHeader);
        return yeuCauRepository.findByRequester(userId);
    }

    public ReliefRequestResponse findById(String authorizationHeader, UUID requestId) {
        UUID userId = requireUserId(authorizationHeader);
        ReliefRequestResponse response = yeuCauRepository.findByIdForRequester(userId, requestId);
        if (response == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy yêu cầu hoặc bạn không có quyền truy cập");
        }
        return response;
    }

    private UUID requireUserId(String authorizationHeader) {
        String token = SecurityHeaderUtil.extractBearerToken(authorizationHeader);
        if (token == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Cần đăng nhập để thực hiện chức năng này");
        }
        try {
            return jwtService.validateRefreshToken(token).userId();
        } catch (Exception ex) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Token không hợp lệ hoặc đã hết hạn");
        }
    }
}
