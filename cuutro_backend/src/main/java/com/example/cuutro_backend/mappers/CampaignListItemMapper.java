package com.example.cuutro_backend.mappers;

import java.math.BigDecimal;

import org.springframework.stereotype.Component;

import com.example.cuutro_backend.dtos.chiendich.CampaignListItemResponse;
import com.example.cuutro_backend.repositories.projections.CampaignListItemProjection;

@Component
public class CampaignListItemMapper {
    public CampaignListItemResponse toResponse(CampaignListItemProjection row) {
        return new CampaignListItemResponse(
                row.getId(),
                row.getName(),
                row.getDescription(),
                row.getStatus(),
                row.getSupportStatus(),
                row.getIsSos() != null && row.getIsSos(),
                row.getVerifiedAt(),
                row.getLocation(),
                row.getCategoryName(),
                row.getImageUrl(),
                defaultMoney(row.getRequestedAmount()),
                defaultMoney(row.getReceivedAmount()),
                row.getDonorCount() == null ? 0L : row.getDonorCount(),
                row.getFundraisingStartAt(),
                row.getFundraisingEndAt(),
                row.getCreatedAt(),
                true
        );
    }

    private BigDecimal defaultMoney(BigDecimal value) {
        return value == null ? BigDecimal.ZERO : value;
    }
}
