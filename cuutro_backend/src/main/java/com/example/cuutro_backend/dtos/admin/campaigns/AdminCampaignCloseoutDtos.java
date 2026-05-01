package com.example.cuutro_backend.dtos.admin.campaigns;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

public class AdminCampaignCloseoutDtos {
    public record CloseoutHeader(
            UUID id,
            String code,
            String name,
            String status,
            OffsetDateTime fundraisingStartAt,
            OffsetDateTime fundraisingEndAt,
            OffsetDateTime openedAt,
            String areaLabel,
            String districtLabel,
            String categoryLabel,
            String linkedRequestCode,
            BigDecimal targetAmount
    ) {
    }

    public record FinanceByDayPoint(
            String dayLabel,
            BigDecimal amount
    ) {
    }

    public record NeedsKindSummary(
            String kind,
            BigDecimal requiredAmount,
            BigDecimal receivedAmount,
            BigDecimal requiredQty,
            BigDecimal receivedQty
    ) {
    }

    public record CloseoutKpis(
            BigDecimal verifiedCash,
            Integer donorCount,
            Integer contributionCount,
            Integer volunteerCount,
            Integer stagingPoints,
            Integer evidenceTotal
    ) {
    }

    public record CloseoutSummaryResponse(
            CloseoutHeader header,
            CloseoutKpis kpis,
            List<FinanceByDayPoint> financeByDay,
            List<NeedsKindSummary> needsByKind
    ) {
    }
}

