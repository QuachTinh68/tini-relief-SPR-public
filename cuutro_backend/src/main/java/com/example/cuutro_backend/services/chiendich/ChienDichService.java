package com.example.cuutro_backend.services.chiendich;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import java.util.UUID;

import com.example.cuutro_backend.dtos.chiendich.CampaignDetailResponse;
import com.example.cuutro_backend.dtos.chiendich.CampaignDonorLedgerRowResponse;
import com.example.cuutro_backend.dtos.chiendich.CampaignListFilterRequest;
import com.example.cuutro_backend.dtos.chiendich.CampaignListItemResponse;
import com.example.cuutro_backend.dtos.common.PageResponse;
import com.example.cuutro_backend.mappers.CampaignDetailMapper;
import com.example.cuutro_backend.mappers.CampaignListItemMapper;
import com.example.cuutro_backend.repositories.ChienDichRepository;
import com.example.cuutro_backend.services.payment.CashPaymentMatchingService;
import com.example.cuutro_backend.repositories.projections.CampaignActivityProjection;
import com.example.cuutro_backend.repositories.projections.CampaignDetailProjection;
import com.example.cuutro_backend.repositories.projections.CampaignDonorFeedProjection;
import com.example.cuutro_backend.repositories.projections.CampaignDonorLedgerProjection;
import com.example.cuutro_backend.repositories.projections.CampaignListItemProjection;
import com.example.cuutro_backend.repositories.projections.CampaignNeedProjection;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ChienDichService {
    private final ChienDichRepository chienDichRepository;
    private final CampaignListItemMapper campaignListItemMapper;
    private final CampaignDetailMapper campaignDetailMapper;
    private final CashPaymentMatchingService cashPaymentMatchingService;

    public PageResponse<CampaignListItemResponse> findCampaigns(CampaignListFilterRequest filter) {
        Page<CampaignListItemProjection> page = chienDichRepository.findCampaignListItems(
                filter.normalizedStatus(),
                filter.normalizedCategory(),
                filter.normalizedSearch(),
                PageRequest.of(filter.normalizedPage(), filter.normalizedSize())
        );

        Page<CampaignListItemResponse> mappedPage = page.map(campaignListItemMapper::toResponse);
        return PageResponse.from(mappedPage);
    }

    public CampaignDetailResponse findCampaignDetail(UUID campaignId) {
        CampaignDetailProjection campaign = chienDichRepository.findCampaignDetailById(campaignId);
        if (campaign == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Campaign not found: " + campaignId);
        }

        java.util.List<CampaignNeedProjection> needs = chienDichRepository.findCampaignNeedsByCampaignId(campaignId);
        java.util.List<CampaignActivityProjection> activities =
                chienDichRepository.findCampaignActivitiesByCampaignId(campaignId);
        java.util.List<CampaignDonorFeedProjection> donorRows =
                chienDichRepository.findRecentDonationsByCampaignId(campaignId);
        return campaignDetailMapper.toResponse(campaign, needs, activities, donorRows);
    }

    public java.util.List<CampaignDonorLedgerRowResponse> findCampaignDonationLedger(
            UUID campaignId,
            String q,
            String kind,
            UUID needId
    ) {
        cashPaymentMatchingService.matchPendingForCampaign(campaignId);
        java.util.List<CampaignDonorLedgerProjection> rows =
                chienDichRepository.findDonationLedgerByCampaignId(campaignId, q, kind, needId);
        return rows.stream().map(this::toLedgerRow).toList();
    }

    private CampaignDonorLedgerRowResponse toLedgerRow(CampaignDonorLedgerProjection row) {
        return new CampaignDonorLedgerRowResponse(
                row.getDonationId(),
                row.getDonorName(),
                row.getDisplayCash(),
                row.getCashPaymentStatus(),
                row.getCashPaidAt(),
                row.getFirstItemKind(),
                row.getFirstNeedId(),
                row.getFirstNeedLabel(),
                row.getFirstPledgedQty(),
                row.getFirstUnit(),
                row.getFirstPledgedAmount(),
                row.getCreatedAt()
        );
    }
}
