package com.example.cuutro_backend.apis.yeucau;

import java.util.List;
import java.util.UUID;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.example.cuutro_backend.dtos.tiepnhan.VolunteerReceiptDtos;
import com.example.cuutro_backend.dtos.yeucau.CreateReliefRequestRequest;
import com.example.cuutro_backend.dtos.yeucau.ReliefEvidenceUploadResponse;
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

    @GetMapping("/vat-pham")
    public VolunteerReceiptDtos.VatPhamOption[] searchVatPham(
            @RequestParam(name = "q", defaultValue = "") String q,
            @RequestParam(name = "kind", defaultValue = "") String kind,
            @RequestParam(name = "size", defaultValue = "20") int size
    ) {
        return yeuCauService.searchVatPham(q, kind, size).toArray(new VolunteerReceiptDtos.VatPhamOption[0]);
    }

    @PostMapping
    public ReliefRequestResponse create(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @Valid @RequestBody CreateReliefRequestRequest request
    ) {
        return yeuCauService.create(authorization, request);
    }

    @PostMapping("/uploads")
    public ReliefEvidenceUploadResponse uploadEvidence(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @RequestParam(name = "kind", defaultValue = "doc") String kind,
            @RequestPart("files") List<MultipartFile> files
    ) {
        return yeuCauService.uploadEvidence(authorization, kind, files);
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

    @PatchMapping("/{requestId}")
    public ReliefRequestResponse update(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @PathVariable UUID requestId,
            @Valid @RequestBody CreateReliefRequestRequest request
    ) {
        return yeuCauService.update(authorization, requestId, request);
    }
}
