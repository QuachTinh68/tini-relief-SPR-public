package com.example.cuutro_backend.dtos.admin.campaigns;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

public class AdminCampaignCloseoutReportDtos {
    public record ReportHeader(
            UUID id,
            String code,
            String name,
            String areaLabel,
            String districtLabel,
            String description,
            BigDecimal targetAmount
    ) {
    }

    public record LedgerStat(
            BigDecimal verifiedCash,
            Integer donorCount,
            Integer contributionCount,
            Integer anonymousCount
    ) {
    }

    public record DistRow(String label, Integer count) {
    }

    public record CashLedgerRow(
            OffsetDateTime verifiedAt,
            boolean anonymous,
            String donorName,
            String detail,
            BigDecimal amount
    ) {
    }

    public record ItemLedgerRow(
            OffsetDateTime pledgedAt,
            boolean anonymous,
            String donorName,
            String kind,
            String detail,
            BigDecimal qty,
            String unit
    ) {
    }

    public record OpsSummary(
            Integer activitiesCompleted,
            Integer fieldReportsApproved,
            Integer stagingPoints,
            Integer reliefPoints,
            Integer auditLogs,
            Integer evidenceTotal,
            Integer evidenceInPdf,
            Integer evidencePublic,
            Boolean publicPack
    ) {
    }

    public record ReportEvidenceRow(
            UUID id,
            String fileUrl,
            String mimeType,
            String originalName,
            String category,
            String note,
            boolean inReportPdf
    ) {
    }

    public record ReportDataResponse(
            Boolean reportAvailable,
            ReportHeader header,
            LedgerStat stats,
            List<DistRow> kindDist,
            List<DistRow> statusDist,
            OpsSummary ops,
            List<CashLedgerRow> cashLedger,
            List<ItemLedgerRow> itemLedger,
            List<ReportEvidenceRow> evidenceInPdf
    ) {
    }
}

