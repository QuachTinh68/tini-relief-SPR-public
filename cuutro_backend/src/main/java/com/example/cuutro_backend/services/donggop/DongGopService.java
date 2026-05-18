package com.example.cuutro_backend.services.donggop;

import java.util.List;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.example.cuutro_backend.dtos.donggop.CreateCashDonationRequest;
import com.example.cuutro_backend.dtos.donggop.CreateItemDonationRequest;
import com.example.cuutro_backend.dtos.donggop.DonationResponse;
import com.example.cuutro_backend.dtos.donggop.MyDonationSummaryResponse;
import com.example.cuutro_backend.repositories.DongGopJdbcRepository;
import com.example.cuutro_backend.repositories.DongGopJdbcRepository.ItemLineInput;
import com.example.cuutro_backend.services.auth.JwtService;
import com.example.cuutro_backend.utils.SecurityHeaderUtil;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class DongGopService {
    private final DongGopJdbcRepository dongGopJdbcRepository;
    private final JwtService jwtService;

    public UUID createCashDonation(String authorizationHeader, CreateCashDonationRequest req) {
        UUID userId = tryUserId(authorizationHeader);
        String display = normalizeMessage(req.donorDisplayName());
        if (!req.anonymous()) {
            if (userId == null && display == null) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cần họ tên khi không ẩn danh");
            }
        } else {
            display = null;
        }
        return dongGopJdbcRepository.insertCashDonation(
                req.campaignId(),
                userId,
                req.anonymous(),
                display,
                normalizeMessage(req.message()),
                req.needId(),
                req.amount()
        );
    }

    private UUID tryUserId(String authorizationHeader) {
        String token = SecurityHeaderUtil.extractBearerToken(authorizationHeader);
        if (token == null) {
            return null;
        }
        try {
            return jwtService.validateAccessToken(token).userId();
        } catch (Exception ex) {
            return null;
        }
    }

    public UUID createGoodsDonation(String authorizationHeader, CreateItemDonationRequest req) {
        UUID userId = requireUserId(authorizationHeader);
        List<ItemLineInput> lines = req.items().stream()
                .map(i -> new ItemLineInput(i.needId(), i.qty(), i.unit(), normalizeMessage(i.note())))
                .toList();
        return dongGopJdbcRepository.insertItemDonation(
                req.campaignId(),
                userId,
                req.anonymous(),
                normalizeMessage(req.message()),
                lines,
                "ITEM"
        );
    }

    public UUID createVehicleDonation(String authorizationHeader, CreateItemDonationRequest req) {
        UUID userId = requireUserId(authorizationHeader);
        List<ItemLineInput> lines = req.items().stream()
                .map(i -> new ItemLineInput(i.needId(), i.qty(), i.unit(), normalizeMessage(i.note())))
                .toList();
        return dongGopJdbcRepository.insertItemDonation(
                req.campaignId(),
                userId,
                req.anonymous(),
                normalizeMessage(req.message()),
                lines,
                "ASSET"
        );
    }

    public List<DonationResponse> findMyDonations(String authorizationHeader) {
        UUID userId = requireUserId(authorizationHeader);
        return dongGopJdbcRepository.findMyDonations(userId);
    }

    public MyDonationSummaryResponse findMyDonationSummary(String authorizationHeader) {
        UUID userId = requireUserId(authorizationHeader);
        return dongGopJdbcRepository.findMyDonationSummary(userId);
    }

    public void confirmItemSentByUser(String authorizationHeader, UUID donationId, UUID itemId) {
        UUID userId = requireUserId(authorizationHeader);
        int updated = dongGopJdbcRepository.markDonationItemShippedByDonor(donationId, itemId, userId);
        if (updated > 0) return;
        throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Không thể xác nhận gửi cho hạng mục này. Chỉ hạng mục đã duyệt, có số lượng và phiếu đang chờ gửi mới được đánh dấu."
        );
    }

    public void cancelItemRegistrationByUser(String authorizationHeader, UUID donationId, UUID itemId) {
        UUID userId = requireUserId(authorizationHeader);
        int updated = dongGopJdbcRepository.cancelDonationItemRegistrationByDonor(donationId, itemId, userId);
        if (updated > 0) return;
        throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Không thể hủy đăng ký. Chỉ hạng mục chưa được duyệt (chờ duyệt) mới được hủy."
        );
    }

    private UUID requireUserId(String authorizationHeader) {
        String token = SecurityHeaderUtil.extractBearerToken(authorizationHeader);
        if (token == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Cần đăng nhập để thực hiện chức năng này");
        }
        try {
            return jwtService.validateAccessToken(token).userId();
        } catch (Exception ex) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Token không hợp lệ hoặc đã hết hạn");
        }
    }

    private String normalizeMessage(String s) {
        if (s == null) return null;
        String v = s.trim();
        return v.isEmpty() ? null : v;
    }
}
