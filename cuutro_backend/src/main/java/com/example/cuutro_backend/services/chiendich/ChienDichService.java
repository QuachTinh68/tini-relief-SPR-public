package com.example.cuutro_backend.services.chiendich;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import java.util.UUID;

import org.springframework.transaction.annotation.Transactional;

import com.example.cuutro_backend.constants.Roles;
import com.example.cuutro_backend.dtos.chiendich.CampaignCreatedFromRequestResponse;
import com.example.cuutro_backend.dtos.chiendich.CampaignDetailResponse;
import com.example.cuutro_backend.dtos.chiendich.CampaignKpiSummaryResponse;
import com.example.cuutro_backend.dtos.chiendich.CampaignDonorLedgerRowResponse;
import com.example.cuutro_backend.dtos.chiendich.CampaignListFilterRequest;
import com.example.cuutro_backend.dtos.chiendich.CampaignListItemResponse;
import com.example.cuutro_backend.dtos.chiendich.CampaignPinDtos.CampaignPinStateResponse;
import com.example.cuutro_backend.dtos.chiendich.CampaignPinDtos.CampaignPinnedIdsResponse;
import com.example.cuutro_backend.repositories.CampaignPinJdbcRepository;
import com.example.cuutro_backend.dtos.chiendich.CampaignMapFilterRequest;
import com.example.cuutro_backend.dtos.chiendich.CampaignMapItemResponse;
import com.example.cuutro_backend.dtos.chiendich.CampaignMapSummaryResponse;
import com.example.cuutro_backend.dtos.common.PageResponse;
import com.example.cuutro_backend.mappers.CampaignDetailMapper;
import com.example.cuutro_backend.mappers.CampaignListItemMapper;
import com.example.cuutro_backend.repositories.AdminCampaignJdbcRepository;
import com.example.cuutro_backend.repositories.AdminChienDichJdbcRepository;
import com.example.cuutro_backend.repositories.AdminYeuCauJdbcRepository;
import com.example.cuutro_backend.repositories.ChienDichRepository;
import com.example.cuutro_backend.services.auth.JwtService;
import com.example.cuutro_backend.utils.CampaignNeedValuation;
import com.example.cuutro_backend.utils.SecurityHeaderUtil;
import com.example.cuutro_backend.services.payment.CashPaymentMatchingService;
import com.example.cuutro_backend.repositories.projections.CampaignNeedProjection;
import com.example.cuutro_backend.repositories.projections.CampaignActivityProjection;
import com.example.cuutro_backend.repositories.projections.CampaignDetailProjection;
import com.example.cuutro_backend.repositories.projections.CampaignDonorFeedProjection;
import com.example.cuutro_backend.repositories.projections.CampaignDonorLedgerProjection;
import com.example.cuutro_backend.repositories.projections.CampaignListItemProjection;
import com.example.cuutro_backend.repositories.projections.CampaignMapItemProjection;
import com.example.cuutro_backend.repositories.projections.CampaignMapSummaryProjection;
import com.example.cuutro_backend.repositories.projections.CampaignNeedProjection;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ChienDichService {
    private final ChienDichRepository chienDichRepository;
    private final CampaignListItemMapper campaignListItemMapper;
    private final CampaignDetailMapper campaignDetailMapper;
    private final CashPaymentMatchingService cashPaymentMatchingService;
    private final AdminChienDichJdbcRepository adminChienDichJdbcRepository;
    private final AdminCampaignJdbcRepository adminCampaignJdbcRepository;
    private final CampaignPinJdbcRepository campaignPinJdbcRepository;
    private final AdminYeuCauJdbcRepository adminYeuCauJdbcRepository;
    private final JwtService jwtService;

    @Transactional
    public CampaignCreatedFromRequestResponse createCampaignFromReliefRequest(UUID yeuCauId) {
        com.example.cuutro_backend.repositories.AdminChienDichJdbcRepository.YeuCauSnapshot snap =
                adminChienDichJdbcRepository.findYeuCauSnapshot(yeuCauId);
        if (snap == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy yêu cầu cứu trợ");
        }
        String st = snap.status() == null ? "" : snap.status().trim().toUpperCase();
        if (!"VERIFIED".equals(st)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Chỉ yêu cầu ở trạng thái VERIFIED mới chuyển thành chiến dịch"
            );
        }
        if (adminChienDichJdbcRepository.existsChienDichForYeuCau(yeuCauId)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Yêu cầu đã có chiến dịch liên kết");
        }
        UUID campaignId = UUID.randomUUID();
        String name = snap.title() == null || snap.title().isBlank() ? "Chiến dịch cứu trợ" : snap.title().trim();
        String description = snap.description();
        String slug = AdminChienDichJdbcRepository.buildPublicSlug(name, campaignId);
        int guard = 0;
        while (adminChienDichJdbcRepository.publicSlugExists(slug) && guard < 24) {
            slug = AdminChienDichJdbcRepository.buildPublicSlug(name + "-" + guard, UUID.randomUUID());
            guard++;
        }
        if (adminChienDichJdbcRepository.publicSlugExists(slug)) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Không tạo được mã định danh URL (slug)");
        }
        adminChienDichJdbcRepository.insertChienDichReady(campaignId, yeuCauId, name, description, slug);
        adminCampaignJdbcRepository.replaceCampaignNeedsFromRequest(campaignId, yeuCauId);
        int upd = adminYeuCauJdbcRepository.updateStatus(yeuCauId, "CONVERTED_TO_CAMPAIGN", null);
        if (upd <= 0) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Không cập nhật được trạng thái yêu cầu");
        }
        return new CampaignCreatedFromRequestResponse(campaignId, slug, name);
    }

    public CampaignKpiSummaryResponse getAdminKpiSummary() {
        var k = adminChienDichJdbcRepository.queryKpiCounts();
        return new CampaignKpiSummaryResponse(k.total(), k.pending(), k.active(), k.ended());
    }

    public PageResponse<CampaignListItemResponse> findCampaigns(CampaignListFilterRequest filter, String authorizationHeader) {
        boolean isAdmin = isAdminRequest(authorizationHeader);
        String st = filter.normalizedStatus();
        if (!isAdmin && "READY".equalsIgnoreCase(String.valueOf(st))) {
            return PageResponse.from(Page.empty(PageRequest.of(filter.normalizedPage(), filter.normalizedSize())));
        }

        Page<CampaignListItemProjection> page = isAdmin
                ? chienDichRepository.findCampaignListItems(
                st,
                filter.normalizedCategory(),
                filter.normalizedSearch(),
                PageRequest.of(filter.normalizedPage(), filter.normalizedSize())
        )
                : chienDichRepository.findCampaignListItemsPublic(
                st,
                filter.normalizedCategory(),
                filter.normalizedSearch(),
                PageRequest.of(filter.normalizedPage(), filter.normalizedSize())
        );

        Page<CampaignListItemResponse> mappedPage = page
                .map(campaignListItemMapper::toResponse)
                .map(this::enrichCampaignListTotals);
        return PageResponse.from(mappedPage);
    }

    public java.util.List<CampaignListItemResponse> findFeaturedPinnedCampaigns() {
        return chienDichRepository.findPinnedPublicCampaignListItems(PageRequest.of(0, 12)).stream()
                .map(campaignListItemMapper::toResponse)
                .map(this::enrichCampaignListTotals)
                .toList();
    }

    public java.util.List<CampaignListItemResponse> findTopOpenCampaignsByDonorCount(int limit) {
        int size = Math.min(Math.max(limit, 1), 12);
        return chienDichRepository.findTopOpenCampaignsByDonorCount(PageRequest.of(0, size)).stream()
                .map(campaignListItemMapper::toResponse)
                .map(this::enrichCampaignListTotals)
                .toList();
    }

    private CampaignListItemResponse enrichCampaignListTotals(CampaignListItemResponse item) {
        java.util.List<CampaignNeedProjection> needs = chienDichRepository.findCampaignNeedsByCampaignId(item.id());
        boolean cashOnly = isCashOnlyCampaign(needs);
        if (needs == null || needs.isEmpty()) {
            return copyListItem(item, item.requested(), item.received(), cashOnly);
        }
        java.math.BigDecimal requested = CampaignNeedValuation.sumTargetVnd(needs);
        java.math.BigDecimal received = CampaignNeedValuation.sumReceivedVnd(needs);
        if (requested.compareTo(java.math.BigDecimal.ZERO) > 0) {
            return copyListItem(item, requested, received, cashOnly);
        }
        return copyListItem(item, item.requested(), item.received(), cashOnly);
    }

    private static boolean isCashOnlyCampaign(java.util.List<CampaignNeedProjection> needs) {
        if (needs == null || needs.isEmpty()) {
            return true;
        }
        return needs.stream().allMatch(n -> "CASH".equalsIgnoreCase(String.valueOf(n.getKind())));
    }

    private static CampaignListItemResponse copyListItem(
            CampaignListItemResponse item,
            java.math.BigDecimal requested,
            java.math.BigDecimal received,
            boolean cashOnly
    ) {
        return new CampaignListItemResponse(
                item.id(),
                item.title(),
                item.story(),
                item.status(),
                item.supportStatus(),
                item.isSos(),
                item.verifiedAt(),
                item.location(),
                item.categoryName(),
                item.imageUrl(),
                requested,
                received,
                item.donors(),
                item.fundraisingStartAt(),
                item.fundraisingEndAt(),
                item.createdAt(),
                cashOnly
        );
    }

    public CampaignPinnedIdsResponse listPinnedCampaignIds(String authorizationHeader) {
        requireAdminRole(authorizationHeader);
        return new CampaignPinnedIdsResponse(campaignPinJdbcRepository.findPinnedCampaignIds());
    }

    @Transactional
    public CampaignPinStateResponse setCampaignPinned(UUID campaignId, boolean pinned, String authorizationHeader) {
        requireAdminRole(authorizationHeader);
        if (!campaignPinJdbcRepository.setPinned(campaignId, pinned)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy chiến dịch");
        }
        return new CampaignPinStateResponse(campaignId, pinned);
    }

    public CampaignDetailResponse findCampaignDetail(UUID campaignId, String authorizationHeader) {
        boolean isAdmin = isAdminRequest(authorizationHeader);
        adminCampaignJdbcRepository.syncCampaignNeedsFromRequestIfEmpty(campaignId);
        adminCampaignJdbcRepository.backfillNeedUnitValues(campaignId);
        CampaignDetailProjection campaign = chienDichRepository.findCampaignDetailById(campaignId);
        if (campaign == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Campaign not found: " + campaignId);
        }
        if (!isAdmin && "READY".equalsIgnoreCase(String.valueOf(campaign.getStatus()))) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Campaign not found: " + campaignId);
        }

        java.util.List<CampaignNeedProjection> needs = chienDichRepository.findCampaignNeedsByCampaignId(campaignId);
        java.util.List<CampaignActivityProjection> activities =
                chienDichRepository.findCampaignActivitiesByCampaignId(campaignId);
        java.util.List<CampaignDonorFeedProjection> donorRows =
                chienDichRepository.findRecentDonationsByCampaignId(campaignId);
        return campaignDetailMapper.toResponse(campaign, needs, activities, donorRows);
    }

    private boolean isAdminRequest(String authorizationHeader) {
        String token = SecurityHeaderUtil.extractBearerToken(authorizationHeader);
        if (token == null) return false;
        try {
            JwtService.TokenPrincipal p = jwtService.validateAccessToken(token);
            return p.role() != null && Roles.ADMIN.equalsIgnoreCase(p.role());
        } catch (Exception e) {
            return false;
        }
    }

    private void requireAdminRole(String authorizationHeader) {
        if (!isAdminRequest(authorizationHeader)) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Cần đăng nhập quản trị");
        }
    }

    public java.util.List<CampaignMapItemResponse> findCampaignMapItems(CampaignMapFilterRequest filter) {
        java.util.List<CampaignMapItemProjection> rows = chienDichRepository.findCampaignMapItems(
                filter.normalizedStatus(),
                filter.normalizedCategory(),
                filter.normalizedQ(),
                filter.normalizedMinLat(),
                filter.normalizedMaxLat(),
                filter.normalizedMinLng(),
                filter.normalizedMaxLng(),
                filter.normalizedLimit()
        );
        return rows.stream().map(this::toMapItem).toList();
    }

    public CampaignMapSummaryResponse findCampaignMapSummary() {
        CampaignMapSummaryProjection row = chienDichRepository.findCampaignMapSummary();
        if (row == null) {
            return new CampaignMapSummaryResponse(0, 0, 0, 0);
        }
        return new CampaignMapSummaryResponse(
                row.getTotalCampaigns() == null ? 0 : row.getTotalCampaigns(),
                row.getActiveCampaigns() == null ? 0 : row.getActiveCampaigns(),
                row.getTargetReachedCampaigns() == null ? 0 : row.getTargetReachedCampaigns(),
                row.getClosedCampaigns() == null ? 0 : row.getClosedCampaigns()
        );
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
                row.getDonationStatus(),
                row.getCreatedAt()
        );
    }

    private CampaignMapItemResponse toMapItem(CampaignMapItemProjection row) {
        java.util.List<String> categoryCodes = java.util.Arrays.stream(String.valueOf(row.getCategoryCodes()).split(","))
                .map(String::trim)
                .filter(v -> !v.isEmpty() && !"null".equalsIgnoreCase(v))
                .toList();

        return new CampaignMapItemResponse(
                row.getId(),
                row.getName(),
                row.getStatus(),
                row.getSupportStatus(),
                row.getLocation(),
                row.getAddressText(),
                row.getLat(),
                row.getLng(),
                row.getCategoryName(),
                categoryCodes,
                row.getImageUrl(),
                row.getRequestedAmount() == null ? java.math.BigDecimal.ZERO : row.getRequestedAmount(),
                row.getReceivedAmount() == null ? java.math.BigDecimal.ZERO : row.getReceivedAmount(),
                row.getDonorCount() == null ? 0L : row.getDonorCount(),
                row.getFundraisingEndAt(),
                row.getUpdatedAt()
        );
    }
}
