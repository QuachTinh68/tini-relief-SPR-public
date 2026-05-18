package com.example.cuutro_backend.apis.chiendich;

import java.util.UUID;
import java.util.List;
import java.util.Objects;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.atomic.AtomicBoolean;

import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import com.example.cuutro_backend.dtos.chiendich.CampaignDetailResponse;
import com.example.cuutro_backend.dtos.chiendich.CampaignDonorLedgerRowResponse;
import com.example.cuutro_backend.dtos.chiendich.CampaignListFilterRequest;
import com.example.cuutro_backend.dtos.chiendich.CampaignListItemResponse;
import com.example.cuutro_backend.dtos.chiendich.CampaignPinDtos.CampaignPinRequest;
import com.example.cuutro_backend.dtos.chiendich.CampaignPinDtos.CampaignPinStateResponse;
import com.example.cuutro_backend.dtos.chiendich.CampaignPinDtos.CampaignPinnedIdsResponse;
import com.example.cuutro_backend.dtos.chiendich.CampaignMapFilterRequest;
import com.example.cuutro_backend.dtos.chiendich.CampaignMapItemResponse;
import com.example.cuutro_backend.dtos.chiendich.CampaignMapSummaryResponse;
import com.example.cuutro_backend.dtos.common.PageResponse;
import com.example.cuutro_backend.dtos.admin.campaigns.AdminCampaignCloseoutReportDtos;
import com.example.cuutro_backend.services.chiendich.ChienDichService;
import com.example.cuutro_backend.services.chiendich.AdminCampaignCloseoutReportService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/campaigns")
@CrossOrigin(origins = { "http://localhost:5173", "http://127.0.0.1:5173" })
@RequiredArgsConstructor
public class ChienDichController {
    private final ChienDichService chienDichService;
    private final AdminCampaignCloseoutReportService adminCampaignCloseoutReportService;

    @GetMapping
    public PageResponse<CampaignListItemResponse> getCampaigns(
            @ModelAttribute CampaignListFilterRequest filter,
            @RequestHeader(value = "Authorization", required = false) String authorization
    ) {
        return chienDichService.findCampaigns(filter, authorization);
    }

    @GetMapping("/featured")
    public List<CampaignListItemResponse> getFeaturedPinnedCampaigns() {
        return chienDichService.findFeaturedPinnedCampaigns();
    }

    @GetMapping("/top-open")
    public List<CampaignListItemResponse> getTopOpenCampaignsByDonorCount(
            @RequestParam(name = "limit", defaultValue = "3") int limit
    ) {
        return chienDichService.findTopOpenCampaignsByDonorCount(limit);
    }

    @GetMapping("/{campaignId}")
    public CampaignDetailResponse getCampaignDetail(
            @PathVariable UUID campaignId,
            @RequestHeader(value = "Authorization", required = false) String authorization
    ) {
        return chienDichService.findCampaignDetail(campaignId, authorization);
    }

    @GetMapping("/{campaignId}/closeout/report-data")
    public AdminCampaignCloseoutReportDtos.ReportDataResponse getCampaignCloseoutReportData(
            @PathVariable UUID campaignId
    ) {
        return adminCampaignCloseoutReportService.getReportDataPublic(campaignId);
    }

    @GetMapping("/{campaignId}/donations")
    public java.util.List<CampaignDonorLedgerRowResponse> getDonationLedger(
            @PathVariable UUID campaignId,
            @RequestParam(value = "q", required = false) String q,
            @RequestParam(value = "kind", required = false) String kind,
            @RequestParam(value = "needId", required = false) UUID needId
    ) {
        return chienDichService.findCampaignDonationLedger(campaignId, q, kind, needId);
    }

    @GetMapping("/map")
    public java.util.List<CampaignMapItemResponse> getCampaignMapItems(@ModelAttribute CampaignMapFilterRequest filter) {
        return chienDichService.findCampaignMapItems(filter);
    }

    @GetMapping("/map-summary")
    public CampaignMapSummaryResponse getCampaignMapSummary() {
        return chienDichService.findCampaignMapSummary();
    }

    @GetMapping(value = "/{campaignId}/donations/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter streamDonationLedger(
            @PathVariable UUID campaignId,
            @RequestParam(value = "q", required = false) String q,
            @RequestParam(value = "kind", required = false) String kind,
            @RequestParam(value = "needId", required = false) UUID needId
    ) {
        SseEmitter emitter = new SseEmitter(0L);
        AtomicBoolean active = new AtomicBoolean(true);
        emitter.onCompletion(() -> active.set(false));
        emitter.onTimeout(() -> active.set(false));
        emitter.onError((err) -> active.set(false));

        CompletableFuture.runAsync(() -> {
            String lastFingerprint = null;
            while (active.get()) {
                try {
                    List<CampaignDonorLedgerRowResponse> rows =
                            chienDichService.findCampaignDonationLedger(campaignId, q, kind, needId);

                    String nextFingerprint = Integer.toHexString(Objects.hash(rows));
                    if (!Objects.equals(lastFingerprint, nextFingerprint)) {
                        emitter.send(SseEmitter.event().name("ledger").data(rows));
                        lastFingerprint = nextFingerprint;
                    } else {
                        emitter.send(SseEmitter.event().name("heartbeat").data("ok"));
                    }

                    Thread.sleep(4000);
                } catch (Exception e) {
                    active.set(false);
                    emitter.completeWithError(e);
                }
            }
            emitter.complete();
        });

        return emitter;
    }
}
