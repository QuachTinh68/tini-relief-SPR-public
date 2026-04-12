package com.example.cuutro_backend.apis.yeucau;

import java.util.List;
import java.util.UUID;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.cuutro_backend.dtos.yeucau.CreateReliefRequestRequest;
import com.example.cuutro_backend.dtos.yeucau.ReliefRequestListItemResponse;
import com.example.cuutro_backend.dtos.yeucau.ReliefRequestResponse;
import com.example.cuutro_backend.services.yeucau.YeuCauService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/relief-requests")
@RequiredArgsConstructor
public class YeuCauController {
    private final YeuCauService yeuCauService;

    @PostMapping
    public ReliefRequestResponse create(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @Valid @RequestBody CreateReliefRequestRequest request
    ) {
        return yeuCauService.create(authorization, request);
    }

    @GetMapping("/my")
    public List<ReliefRequestListItemResponse> myRequests(
            @RequestHeader(value = "Authorization", required = false) String authorization
    ) {
        return yeuCauService.findMine(authorization);
    }

    @GetMapping("/{requestId}")
    public ReliefRequestResponse detail(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @PathVariable UUID requestId
    ) {
        return yeuCauService.findById(authorization, requestId);
    }
}
