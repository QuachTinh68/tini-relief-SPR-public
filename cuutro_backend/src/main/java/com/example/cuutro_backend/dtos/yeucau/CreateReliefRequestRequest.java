package com.example.cuutro_backend.dtos.yeucau;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CreateReliefRequestRequest(
        @NotBlank String senderType,
        String contactEmail,
        String contactAddress,
        String contactRole,
        String contactNote,
        @NotBlank @Size(min = 5, max = 255) String title,
        @Size(max = 5000) String description,
        @NotBlank String severity,
        Integer affectedPeople,
        @Size(max = 64) String incidentType,
        String locationNote,
        @NotBlank String contactName,
        @NotBlank String contactPhone,
        @NotBlank String addressText,
        @NotNull BigDecimal lat,
        @NotNull BigDecimal lng,
        boolean otpVerified,
        boolean urgent,
        List<String> vulnerableGroups,
        @Valid EvidencePayload evidence,
        String requestSubmitterType,
        List<@Valid BeneficiaryPayload> beneficiaries,
        @NotEmpty List<@Valid NeedPayload> needs
) {
    public record BeneficiaryPayload(
            @NotBlank String kind,
            @NotBlank String name,
            String phone,
            String addressText,
            Integer affectedPeople,
            String relation,
            String note,
            Boolean isPrimary
    ) {
    }

    public record NeedPayload(
            @NotBlank String kind,
            @NotBlank String name,
            UUID vatPhamId,
            String unit,
            @DecimalMin("0.0") BigDecimal qty,
            @DecimalMin("0.0") BigDecimal amount,
            String note
    ) {
    }

    public record EvidencePayload(
            List<String> imageNames,
            List<String> docNames,
            String note
    ) {
    }
}

