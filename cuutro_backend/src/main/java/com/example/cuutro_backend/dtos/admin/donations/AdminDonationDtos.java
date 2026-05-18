package com.example.cuutro_backend.dtos.admin.donations;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

public class AdminDonationDtos {
    public record ProcessListResponse(
            ProcessStats stats,
            List<ProcessTicket> items,
            long total,
            int page,
            int size
    ) {}

    public record ProcessStats(
            long totalTodayAmount,
            long pendingCount,
            long shippingCount,
            long completedCount,
            long rejectedCount
    ) {}

    public record ProcessTicket(
            UUID donationId,
            String donationCode,
            String donorName,
            UUID campaignId,
            String campaignName,
            String supportKinds,
            long itemCount,
            String statusCode,
            String createdAt,
            String note,
            List<ProcessTicketItem> items
    ) {}

    public record ProcessTicketItem(
            UUID itemId,
            String kindCode,
            String itemName,
            Double pledgedQty,
            String unit
    ) {}

    public record CashListResponse(
            CashStats stats,
            List<CashRow> items,
            long total,
            int page,
            int size
    ) {}

    public record CashStats(
            long todayTransactionCount,
            long sevenDayTransactionCount,
            long sevenDayAmount
    ) {}

    public record CashRow(
            UUID donationId,
            String donationCode,
            String donorName,
            UUID campaignId,
            String campaignName,
            long amount,
            String paymentStatusCode,
            String paidAt
    ) {}

    public record DonationDetailResponse(
            UUID donationId,
            String donationCode,
            String statusCode,
            String donorName,
            String donorPhone,
            UUID campaignId,
            String campaignName,
            String createdAt,
            String message,
            List<DonationDetailItem> items
    ) {}

    public record DonationDetailItem(
            UUID itemId,
            String kindCode,
            String itemName,
            Double pledgedQty,
            String unit,
            double requiredQty,
            double registeredQty,
            long receivedQty,
            long missingQty,
            int progressPercent,
            String adminLineStatus,
            OffsetDateTime donorShipConfirmedAt
    ) {}

    public record UpdateDonationStatusRequest(String statusCode) {}

    public record UpdateItemQtyRequest(Double pledgedQty) {}

    public record UpdateItemLineStatusRequest(String statusCode) {}

    public record DonationItemApprovalMailContext(
            UUID donationId,
            UUID itemId,
            UUID campaignId,
            String donorEmail,
            String donorName,
            String campaignName,
            String itemName,
            String kindCode,
            boolean anonymous
    ) {}
}
