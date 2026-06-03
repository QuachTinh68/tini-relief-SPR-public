package com.example.cuutro_backend.mappers;

import java.math.BigDecimal;
import java.text.NumberFormat;
import java.time.Instant;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Locale;

import org.springframework.stereotype.Component;

import com.example.cuutro_backend.dtos.chiendich.CampaignActivityItemResponse;
import com.example.cuutro_backend.dtos.chiendich.CampaignDetailResponse;
import com.example.cuutro_backend.dtos.chiendich.CampaignNeedResponse;
import com.example.cuutro_backend.repositories.projections.CampaignActivityProjection;
import com.example.cuutro_backend.repositories.projections.CampaignDetailProjection;
import com.example.cuutro_backend.repositories.projections.CampaignDonorFeedProjection;
import com.example.cuutro_backend.repositories.projections.CampaignNeedProjection;
import com.example.cuutro_backend.utils.CampaignNeedValuation;

@Component
public class CampaignDetailMapper {

    private static final ZoneId VN_ZONE = ZoneId.of("Asia/Ho_Chi_Minh");
    private static final DateTimeFormatter DATE_FMT = DateTimeFormatter.ofPattern("dd/MM/yyyy").withZone(VN_ZONE);

    public CampaignDetailResponse toResponse(
            CampaignDetailProjection campaign,
            List<CampaignNeedProjection> needs,
            List<CampaignActivityProjection> activities,
            List<CampaignDonorFeedProjection> donorRows
    ) {
        BigDecimal requested = defaultMoney(campaign.getRequestedAmount());
        BigDecimal received = defaultMoney(campaign.getReceivedAmount());
        if (needs != null && !needs.isEmpty()) {
            BigDecimal fromNeedsRequested = CampaignNeedValuation.sumTargetVnd(needs);
            BigDecimal fromNeedsReceived = CampaignNeedValuation.sumReceivedVnd(needs);
            if (fromNeedsRequested.compareTo(BigDecimal.ZERO) > 0) {
                requested = fromNeedsRequested;
                received = fromNeedsReceived;
            }
        }

        return new CampaignDetailResponse(
                campaign.getId(),
                campaign.getName(),
                campaign.getDescription(),
                campaign.getImageUrl(),
                campaign.getStatus(),
                campaign.getPublicSlug(),
                campaign.getStagingPointName(),
                campaign.getStagingVolunteerName(),
                campaign.getStagingVolunteerPhone(),
                requested,
                received,
                campaign.getDonorCount() == null ? 0L : campaign.getDonorCount(),
                campaign.getFundraisingEndAt(),
                campaign.getCreatedAt(),
                needs.stream().map(this::toNeedResponse).toList(),
                activities.stream().map(this::toActivityItem).toList(),
                donorRows.stream().map(this::toDonorItem).toList()
        );
    }

    public CampaignNeedResponse toNeedResponse(CampaignNeedProjection need) {
        return new CampaignNeedResponse(
                need.getId(),
                need.getKind(),
                need.getName(),
                need.getUnit(),
                defaultMoney(need.getRequiredQty()),
                defaultMoney(need.getRequiredAmount()),
                defaultMoney(need.getEstimatedUnitValue()),
                defaultMoney(need.getRegisteredQty()),
                defaultMoney(need.getReceivedQty()),
                defaultMoney(need.getReceivedAmount())
        );
    }

    private CampaignActivityItemResponse toActivityItem(CampaignActivityProjection row) {
        return new CampaignActivityItemResponse(
                row.getId(),
                row.getTitle(),
                buildActivityMeta(row)
        );
    }

    private String buildActivityMeta(CampaignActivityProjection row) {
        Instant when = row.getStartAt() != null ? row.getStartAt() : row.getCreatedAt();
        String datePart = when == null ? "" : DATE_FMT.format(when);
        String desc = row.getDescription();
        if (desc == null || desc.isBlank()) {
            return datePart.isEmpty() ? "Hoạt động chiến dịch" : datePart;
        }
        String shortDesc = desc.length() > 120 ? desc.substring(0, 117) + "…" : desc.trim();
        if (datePart.isEmpty()) {
            return shortDesc;
        }
        return datePart + " · " + shortDesc;
    }

    private CampaignActivityItemResponse toDonorItem(CampaignDonorFeedProjection row) {
        return new CampaignActivityItemResponse(
                row.getId(),
                buildDonorTitle(row),
                buildDonorMeta(row)
        );
    }

    private String buildDonorTitle(CampaignDonorFeedProjection row) {
        String name = row.getDonorName() == null ? "Người ủng hộ" : row.getDonorName();
        BigDecimal cash = defaultMoney(row.getVerifiedCash());
        if (cash.compareTo(BigDecimal.ZERO) > 0) {
            return name + " · " + formatVnd(cash);
        }
        BigDecimal qty = row.getFirstItemQty();
        if (qty != null && qty.compareTo(BigDecimal.ZERO) > 0) {
            String unit = row.getFirstItemUnit() == null ? "" : " " + row.getFirstItemUnit();
            return name + " · " + formatNumber(qty) + unit.trim();
        }
        return name + " · Đóng góp";
    }

    private String buildDonorMeta(CampaignDonorFeedProjection row) {
        String datePart = row.getCreatedAt() == null ? "" : DATE_FMT.format(row.getCreatedAt());

        String kind = row.getFirstItemKind();
        String kindLabel;
        if (kind == null) {
            BigDecimal cash = defaultMoney(row.getVerifiedCash());
            kindLabel = cash.compareTo(BigDecimal.ZERO) > 0 ? "Ủng hộ tiền mặt" : "Đóng góp";
        } else {
            kindLabel = switch (kind) {
                case "CASH" -> "Ủng hộ tiền mặt";
                case "ITEM" -> "Đóng góp hiện vật";
                case "ASSET" -> "Hỗ trợ phương tiện";
                case "SERVICE" -> "Hỗ trợ dịch vụ";
                case "HUMAN" -> "Hỗ trợ nhân lực";
                default -> "Đóng góp";
            };
        }

        String label = row.getFirstNeedLabel();
        String needLabel = (label == null || label.isBlank()) ? "" : label.trim();

        if (datePart.isEmpty()) {
            return needLabel.isEmpty() ? kindLabel : (kindLabel + " · " + needLabel);
        }
        if (needLabel.isEmpty()) {
            return datePart + " · " + kindLabel;
        }
        return datePart + " · " + kindLabel + " · " + needLabel;
    }

    private String formatVnd(BigDecimal amount) {
        return formatNumber(amount) + " đ";
    }

    private String formatNumber(BigDecimal n) {
        NumberFormat nf = NumberFormat.getNumberInstance(Locale.forLanguageTag("vi-VN"));
        nf.setMaximumFractionDigits(3);
        nf.setMinimumFractionDigits(0);
        return nf.format(n);
    }

    private BigDecimal defaultMoney(BigDecimal value) {
        return value == null ? BigDecimal.ZERO : value;
    }
}
