package com.example.cuutro_backend.apis.donggop;

import java.util.Map;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.example.cuutro_backend.dtos.admin.donations.AdminDonationDtos;
import com.example.cuutro_backend.services.donggop.DongGopAdminService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/admin/donations")
@RequiredArgsConstructor
public class AdminDongGopController {
    private final DongGopAdminService dongGopAdminService;

    @GetMapping("/process")
    public AdminDonationDtos.ProcessListResponse getProcessList(
            @RequestParam(name = "tab", defaultValue = "pending") String tab,
            @RequestParam(name = "kind", defaultValue = "ALL") String kind,
            @RequestParam(name = "q", defaultValue = "") String q,
            @RequestParam(name = "page", defaultValue = "0") int page,
            @RequestParam(name = "size", defaultValue = "8") int size
    ) {
        return dongGopAdminService.getProcessList(tab, kind, q, page, size);
    }

    @GetMapping("/cash")
    public AdminDonationDtos.CashListResponse getCashList(
            @RequestParam(name = "q", defaultValue = "") String q,
            @RequestParam(name = "dateFrom", defaultValue = "") String dateFrom,
            @RequestParam(name = "dateTo", defaultValue = "") String dateTo,
            @RequestParam(name = "page", defaultValue = "0") int page,
            @RequestParam(name = "size", defaultValue = "8") int size
    ) {
        return dongGopAdminService.getCashList(q, dateFrom, dateTo, page, size);
    }

    @GetMapping("/{donationId}")
    public AdminDonationDtos.DonationDetailResponse getDonationDetail(@PathVariable UUID donationId) {
        return dongGopAdminService.getDonationDetail(donationId);
    }

    @PatchMapping("/{donationId}/confirm")
    public Map<String, Object> confirmDonation(@PathVariable UUID donationId) {
        int updated = dongGopAdminService.confirmDonation(donationId);
        return Map.of("updated", updated);
    }

    @PatchMapping("/{donationId}/verify-cash")
    public Map<String, Object> verifyCash(@PathVariable UUID donationId) {
        int updated = dongGopAdminService.verifyCashDonation(donationId);
        return Map.of("updated", updated);
    }

    @PatchMapping("/{donationId}/status")
    public Map<String, Object> updateStatus(
            @PathVariable UUID donationId,
            @RequestBody AdminDonationDtos.UpdateDonationStatusRequest request
    ) {
        int updated = dongGopAdminService.updateDonationStatus(donationId, request.statusCode());
        return Map.of("updated", updated);
    }

    @PatchMapping("/{donationId}/items/{itemId}/qty")
    public Map<String, Object> updateItemQty(
            @PathVariable UUID donationId,
            @PathVariable UUID itemId,
            @RequestBody AdminDonationDtos.UpdateItemQtyRequest request
    ) {
        int rowsUpdated = dongGopAdminService.updateItemPledgedQty(donationId, itemId, request.pledgedQty());
        if (rowsUpdated == 0) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Không cập nhật được số lượng (hạng mục không tồn tại hoặc không thuộc phiếu)."
            );
        }
        return Map.of("updated", rowsUpdated);
    }

    @PatchMapping("/{donationId}/items/{itemId}/line-status")
    public Map<String, Object> updateItemLineStatus(
            @PathVariable UUID donationId,
            @PathVariable UUID itemId,
            @RequestBody AdminDonationDtos.UpdateItemLineStatusRequest request
    ) {
        String code = request.statusCode() == null ? "" : request.statusCode().trim().toUpperCase();
        int rowsUpdated = switch (code) {
            case "APPROVED" -> dongGopAdminService.approveDonationItemLine(donationId, itemId);
            case "CONFIRMED" -> dongGopAdminService.confirmDonationItemLine(donationId, itemId);
            default -> throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "statusCode phải là APPROVED hoặc CONFIRMED."
            );
        };
        return Map.of("updated", rowsUpdated);
    }
}
