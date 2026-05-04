package com.example.cuutro_backend.apis.donggop;

import java.util.Map;
import java.util.UUID;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.cuutro_backend.dtos.tiepnhan.VolunteerReceiptDtos;
import com.example.cuutro_backend.services.donggop.TiepNhanService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/volunteer/receipts")
@RequiredArgsConstructor
public class VolunteerTiepNhanController {
    private final TiepNhanService tiepNhanService;

    @GetMapping("/meta")
    public VolunteerReceiptDtos.MetaResponse meta() {
        return tiepNhanService.getReceiptMetaForVolunteer();
    }

    @PostMapping
    public Map<String, Object> create(@RequestBody VolunteerReceiptDtos.CreateReceiptRequest body) {
        UUID id = tiepNhanService.createReceiptForVolunteer(body);
        return Map.of("receiptId", id);
    }

    @GetMapping("/vat-pham")
    public VolunteerReceiptDtos.VatPhamOption[] searchVatPham(
            @RequestParam(name = "q", defaultValue = "") String q,
            @RequestParam(name = "size", defaultValue = "20") int size
    ) {
        return tiepNhanService.searchVatPham(q, size).toArray(new VolunteerReceiptDtos.VatPhamOption[0]);
    }

    @GetMapping("/campaign-needs")
    public VolunteerReceiptDtos.CampaignNeedOption[] campaignNeeds(
            @RequestParam(name = "campaignId") UUID campaignId
    ) {
        return tiepNhanService.listCampaignNeedsForVolunteer(campaignId).toArray(new VolunteerReceiptDtos.CampaignNeedOption[0]);
    }
}
