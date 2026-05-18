package com.example.cuutro_backend.services.donggop;

import java.util.List;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.example.cuutro_backend.dtos.tiepnhan.VolunteerReceiptDtos;
import com.example.cuutro_backend.dtos.volunteer.VolunteerAssignedCampaignDtos;
import com.example.cuutro_backend.repositories.volunteer.VolunteerReceiptJdbcRepository;
import com.example.cuutro_backend.security.CurrentUserProvider;
import com.example.cuutro_backend.services.volunteer.VolunteerAssignedCampaignService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class TiepNhanService {
    private final CurrentUserProvider currentUserProvider;
    private final VolunteerAssignedCampaignService volunteerAssignedCampaignService;
    private final VolunteerReceiptJdbcRepository volunteerReceiptJdbcRepository;

    public VolunteerReceiptDtos.MetaResponse getReceiptMetaForVolunteer() {
        currentUserProvider.requireVolunteerOrAdmin();
        List<VolunteerAssignedCampaignDtos.CampaignOption> assigned = volunteerAssignedCampaignService.getAssignedCampaigns();
        UUID uid = currentUserProvider.requireUserId();
        List<VolunteerReceiptDtos.CampaignOption> campaigns = assigned.stream().map(c -> new VolunteerReceiptDtos.CampaignOption(
                c.campaignId(),
                c.name()
        )).toList();
        List<VolunteerReceiptDtos.PointOption> points = volunteerReceiptJdbcRepository.findPointsForVolunteer(uid);
        return new VolunteerReceiptDtos.MetaResponse(campaigns, points);
    }

    public List<VolunteerReceiptDtos.VatPhamOption> searchVatPham(String q, int size) {
        currentUserProvider.requireVolunteerOrAdmin();
        return volunteerReceiptJdbcRepository.searchVatPham(q, "", size);
    }

    public List<VolunteerReceiptDtos.CampaignNeedOption> listCampaignNeedsForVolunteer(UUID campaignId) {
        currentUserProvider.requireVolunteerOrAdmin();
        if (campaignId == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Thiếu campaignId.");
        }
        boolean inScope = volunteerAssignedCampaignService.getAssignedCampaigns()
                .stream()
                .anyMatch(c -> c != null && campaignId.equals(c.campaignId()));
        if (!inScope) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Bạn không có quyền xem nhu cầu của chiến dịch này.");
        }
        return volunteerReceiptJdbcRepository.listCampaignNeeds(campaignId);
    }

    @Transactional
    public UUID createReceiptForVolunteer(VolunteerReceiptDtos.CreateReceiptRequest body) {
        currentUserProvider.requireVolunteerOrAdmin();
        UUID uid = currentUserProvider.requireUserId();
        if (body == null || body.campaignId() == null || body.pointId() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Thiếu campaignId hoặc pointId.");
        }
        if (!volunteerReceiptJdbcRepository.canVolunteerCreateReceiptAtPoint(uid, body.pointId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Bạn không có quyền tạo phiếu tại điểm tập kết này.");
        }

        String note = buildReceiptNote(body);
        UUID receiptId = volunteerReceiptJdbcRepository.insertReceipt(
                body.campaignId(),
                body.pointId(),
                uid,
                body.receivedAt(),
                note
        );

        List<VolunteerReceiptDtos.CreateReceiptItem> items = body.items() == null ? List.of() : body.items();
        if (items.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cần ít nhất 1 hạng mục thực nhận.");
        }
        for (VolunteerReceiptDtos.CreateReceiptItem it : items) {
            String kind = it == null ? "" : it.kind();
            String upper = kind == null ? "" : kind.trim().toUpperCase();
            if (!List.of("ITEM", "ASSET", "SERVICE", "CASH").contains(upper)) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "kind chỉ được ITEM/ASSET/SERVICE/CASH.");
            }
            String mode = it.mode() == null ? "DONATE" : it.mode().trim().toUpperCase();
            if (!List.of("DONATE", "LOAN").contains(mode)) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "mode chỉ được DONATE/LOAN.");
            }
            if ("ASSET".equals(upper) && "LOAN".equals(mode) && it.expectedReturnAt() == null) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Tài sản mượn (ASSET/LOAN) cần expectedReturnAt.");
            }
            if (!"CASH".equals(upper) && it.vatPhamId() == null && (it.name() == null || it.name().trim().isEmpty())) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Thiếu tên hạng mục.");
            }
            volunteerReceiptJdbcRepository.insertReceiptItem(
                    receiptId,
                    upper,
                    it.vatPhamId(),
                    it.name(),
                    it.unit(),
                    it.receivedQty(),
                    it.conditionNote(),
                    mode,
                    it.expectedReturnAt()
            );
        }

        return receiptId;
    }

    private static String buildReceiptNote(VolunteerReceiptDtos.CreateReceiptRequest body) {
        String donor = safeInline(body.donorName());
        String phone = safeInline(body.donorPhone());
        String note = safeInline(body.note());
        String head = "Donor: " + (donor == null ? "—" : donor) + " · Phone: " + (phone == null ? "—" : phone);
        if (note == null) return head;
        return head + "\n" + note;
    }

    private static String safeInline(String v) {
        if (v == null) return null;
        String s = v.trim();
        return s.isEmpty() ? null : s;
    }
}
