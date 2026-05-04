package com.example.cuutro_backend.dtos.tiepnhan;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

public class VolunteerReceiptDtos {
    public record MetaResponse(
            List<CampaignOption> campaigns,
            List<PointOption> points
    ) {}

    public record CampaignOption(
            UUID campaignId,
            String name
    ) {}

    public record PointOption(
            UUID pointId,
            String name
    ) {}

    public record VatPhamOption(
            UUID vatPhamId,
            String code,
            String name,
            String kindDefault,
            String unitDefault
    ) {}

    public record CampaignNeedOption(
            UUID needId,
            String kind,
            UUID vatPhamId,
            String name,
            String unit,
            boolean returnRequired
    ) {}

    public record CreateReceiptRequest(
            UUID campaignId,
            UUID pointId,
            String donorName,
            String donorPhone,
            OffsetDateTime receivedAt,
            String note,
            List<CreateReceiptItem> items
    ) {}

    public record CreateReceiptItem(
            String kind,
            UUID vatPhamId,
            String name,
            String unit,
            String mode,
            Double receivedQty,
            String conditionNote
            ,
            OffsetDateTime expectedReturnAt
    ) {}

    public record CreateReceiptResponse(
            UUID receiptId
    ) {}
}

