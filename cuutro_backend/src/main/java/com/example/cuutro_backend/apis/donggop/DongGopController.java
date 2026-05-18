package com.example.cuutro_backend.apis.donggop;

import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.cuutro_backend.dtos.donggop.CashPaymentStatusResponse;
import com.example.cuutro_backend.dtos.donggop.CreateCashDonationRequest;
import com.example.cuutro_backend.dtos.donggop.CreateItemDonationRequest;
import com.example.cuutro_backend.dtos.donggop.DonationResponse;
import com.example.cuutro_backend.dtos.donggop.MyDonationSummaryResponse;
import com.example.cuutro_backend.services.donggop.DongGopService;
import com.example.cuutro_backend.services.payment.CashPaymentMatchingService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/donations")
@RequiredArgsConstructor
public class DongGopController {
    private final DongGopService dongGopService;
    private final CashPaymentMatchingService cashPaymentMatchingService;

    @PostMapping("/cash")
    public Map<String, UUID> createCash(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @Valid @RequestBody CreateCashDonationRequest request
    ) {
        UUID id = dongGopService.createCashDonation(authorization, request);
        return Map.of("donationId", id);
    }

    @GetMapping("/cash/{donationId}/payment-status")
    public CashPaymentStatusResponse cashPaymentStatus(@PathVariable UUID donationId) {
        return cashPaymentMatchingService.refreshStatus(donationId);
    }

    @PostMapping("/goods")
    public Map<String, UUID> createGoods(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @Valid @RequestBody CreateItemDonationRequest request
    ) {
        UUID id = dongGopService.createGoodsDonation(authorization, request);
        return Map.of("donationId", id);
    }

    @PostMapping("/vehicle")
    public Map<String, UUID> createVehicle(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @Valid @RequestBody CreateItemDonationRequest request
    ) {
        UUID id = dongGopService.createVehicleDonation(authorization, request);
        return Map.of("donationId", id);
    }

    @GetMapping("/my")
    public List<DonationResponse> myDonations(
            @RequestHeader(value = "Authorization", required = false) String authorization
    ) {
        return dongGopService.findMyDonations(authorization);
    }

    @GetMapping("/my/summary")
    public MyDonationSummaryResponse myDonationSummary(
            @RequestHeader(value = "Authorization", required = false) String authorization
    ) {
        return dongGopService.findMyDonationSummary(authorization);
    }

    @PatchMapping("/{donationId}/items/{itemId}/confirm-sent")
    public Map<String, Boolean> confirmItemSent(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @PathVariable UUID donationId,
            @PathVariable UUID itemId
    ) {
        dongGopService.confirmItemSentByUser(authorization, donationId, itemId);
        return Map.of("ok", true);
    }

    @PatchMapping("/{donationId}/items/{itemId}/cancel-registration")
    public Map<String, Boolean> cancelItemRegistration(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @PathVariable UUID donationId,
            @PathVariable UUID itemId
    ) {
        dongGopService.cancelItemRegistrationByUser(authorization, donationId, itemId);
        return Map.of("ok", true);
    }
}
