package com.example.cuutro_backend.services.donggop;

import java.time.OffsetDateTime;
import java.util.Set;
import java.util.UUID;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import com.example.cuutro_backend.dtos.admin.donations.AdminDonationDtos;
import com.example.cuutro_backend.repositories.AdminDonationJdbcRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class DongGopAdminService {
    private static final Set<String> PENDING_APPROVAL = Set.of("PLEDGED", "NEED_MORE_INFO", "PAID_PENDING_CONFIRM");

    private final JdbcTemplate jdbcTemplate;
    private final AdminDonationJdbcRepository adminDonationJdbcRepository;
    private final DonationItemApprovalNotificationService donationItemApprovalNotificationService;

    public AdminDonationDtos.ProcessListResponse getProcessList(String tab, String kind, String q, int page, int size) {
        int safePage = Math.max(0, page);
        int safeSize = Math.max(1, Math.min(size, 50));
        return new AdminDonationDtos.ProcessListResponse(
                adminDonationJdbcRepository.queryProcessStats(),
                adminDonationJdbcRepository.queryProcessTickets(tab, kind, q, safePage, safeSize),
                adminDonationJdbcRepository.countProcessTickets(tab, kind, q),
                safePage,
                safeSize
        );
    }

    public AdminDonationDtos.ProcessListResponse getProcessListForVolunteer(UUID userId, String tab, String kind, String q, int page, int size) {
        int safePage = Math.max(0, page);
        int safeSize = Math.max(1, Math.min(size, 50));
        return new AdminDonationDtos.ProcessListResponse(
                adminDonationJdbcRepository.queryProcessStats(),
                adminDonationJdbcRepository.queryProcessTicketsForVolunteer(userId, tab, kind, q, safePage, safeSize),
                adminDonationJdbcRepository.countProcessTicketsForVolunteer(userId, tab, kind, q),
                safePage,
                safeSize
        );
    }

    public AdminDonationDtos.CashListResponse getCashList(String q, String dateFrom, String dateTo, int page, int size) {
        int safePage = Math.max(0, page);
        int safeSize = Math.max(1, Math.min(size, 50));
        return new AdminDonationDtos.CashListResponse(
                adminDonationJdbcRepository.queryCashStats(),
                adminDonationJdbcRepository.queryCashRows(q, dateFrom, dateTo, safePage, safeSize),
                adminDonationJdbcRepository.countCashRows(q, dateFrom, dateTo),
                safePage,
                safeSize
        );
    }

    public AdminDonationDtos.CashListResponse getCashListForVolunteer(UUID userId, String q, String dateFrom, String dateTo, int page, int size) {
        int safePage = Math.max(0, page);
        int safeSize = Math.max(1, Math.min(size, 50));
        return new AdminDonationDtos.CashListResponse(
                adminDonationJdbcRepository.queryCashStats(),
                adminDonationJdbcRepository.queryCashRowsForVolunteer(userId, q, dateFrom, dateTo, safePage, safeSize),
                adminDonationJdbcRepository.countCashRowsForVolunteer(userId, q, dateFrom, dateTo),
                safePage,
                safeSize
        );
    }

    public AdminDonationDtos.DonationDetailResponse getDonationDetail(UUID donationId) {
        return adminDonationJdbcRepository.findDonationDetail(donationId);
    }

    public AdminDonationDtos.DonationDetailResponse getDonationDetailForVolunteer(UUID userId, UUID donationId) {
        return adminDonationJdbcRepository.findDonationDetailForVolunteer(userId, donationId);
    }

    @Transactional
    public int confirmDonation(UUID donationId) {
        adminDonationJdbcRepository.bulkConfirmOpenApprovedLines(donationId);
        return adminDonationJdbcRepository.updateDonationStatus(donationId, "CONFIRMED");
    }

    @Transactional
    public int confirmDonationForVolunteer(UUID userId, UUID donationId) {
        adminDonationJdbcRepository.bulkConfirmOpenApprovedLines(donationId);
        int updated = adminDonationJdbcRepository.updateDonationStatusForVolunteer(userId, donationId, "CONFIRMED");
        if (updated == 0) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy phiếu trong phạm vi được giao");
        }
        return updated;
    }

    @Transactional
    public int verifyCashDonation(UUID donationId) {
        OffsetDateTime now = OffsetDateTime.now();
        String sql = """
                update giao_dich_tien
                set status = cast(? as payment_status),
                    verified_at = ?
                where dong_gop_id = ?
                """;
        int updatedPayments = jdbcTemplate.update(sql, "VERIFIED", now, donationId);

        adminDonationJdbcRepository.updateDonationStatus(donationId, "CONFIRMED");
        return updatedPayments;
    }

    @Transactional
    public int updateDonationStatus(UUID donationId, String statusCode) {
        int updated = adminDonationJdbcRepository.updateDonationStatus(donationId, statusCode);
        if (updated > 0 && "SCHEDULED".equalsIgnoreCase(statusCode)) {
            adminDonationJdbcRepository.bulkApprovePendingItemLines(donationId);
        }
        return updated;
    }

    @Transactional
    public int updateDonationStatusForVolunteer(UUID userId, UUID donationId, String statusCode) {
        int updated = adminDonationJdbcRepository.updateDonationStatusForVolunteer(userId, donationId, statusCode);
        if (updated == 0) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy phiếu trong phạm vi được giao");
        }
        if ("SCHEDULED".equalsIgnoreCase(statusCode)) {
            adminDonationJdbcRepository.bulkApprovePendingItemLines(donationId);
        }
        return updated;
    }

    @Transactional
    public int approveDonationItemLine(UUID donationId, UUID itemId) {
        int updated = adminDonationJdbcRepository.advanceItemLineToApproved(donationId, itemId);
        if (updated == 0) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Không duyệt được hạng mục (đã duyệt, đã từ chối hoặc không thuộc phiếu)."
            );
        }
        maybeBumpDonationToScheduled(donationId, null);
        donationItemApprovalNotificationService.notifyDonorItemApproved(donationId, itemId);
        return updated;
    }

    @Transactional
    public int approveDonationItemLineForVolunteer(UUID userId, UUID donationId, UUID itemId) {
        int updated = adminDonationJdbcRepository.advanceItemLineToApprovedForVolunteer(userId, donationId, itemId);
        if (updated == 0) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Không duyệt được hạng mục trong phạm vi được giao."
            );
        }
        maybeBumpDonationToScheduled(donationId, userId);
        donationItemApprovalNotificationService.notifyDonorItemApproved(donationId, itemId);
        return updated;
    }

    @Transactional
    public int confirmDonationItemLine(UUID donationId, UUID itemId) {
        int updated = adminDonationJdbcRepository.advanceItemLineToConfirmed(donationId, itemId);
        if (updated == 0) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Chưa thể xác nhận nhận (chỉ áp dụng sau khi hạng mục đã được duyệt)."
            );
        }
        syncDonationAggregateStatusAfterLineChange(donationId, null);
        return updated;
    }

    @Transactional
    public int confirmDonationItemLineForVolunteer(UUID userId, UUID donationId, UUID itemId) {
        int updated = adminDonationJdbcRepository.advanceItemLineToConfirmedForVolunteer(userId, donationId, itemId);
        if (updated == 0) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Chưa thể xác nhận nhận trong phạm vi được giao."
            );
        }
        syncDonationAggregateStatusAfterLineChange(donationId, userId);
        return updated;
    }

    private void maybeBumpDonationToScheduled(UUID donationId, UUID volunteerUserIdOrNull) {
        String st = adminDonationJdbcRepository.findDonationStatusCode(donationId);
        String upper = st == null ? "" : st.trim().toUpperCase();
        if (!PENDING_APPROVAL.contains(upper)) {
            return;
        }
        if (volunteerUserIdOrNull != null) {
            adminDonationJdbcRepository.updateDonationStatusForVolunteer(volunteerUserIdOrNull, donationId, "SCHEDULED");
        } else {
            adminDonationJdbcRepository.updateDonationStatus(donationId, "SCHEDULED");
        }
    }

    private void syncDonationAggregateStatusAfterLineChange(UUID donationId, UUID volunteerUserIdOrNull) {
        AdminDonationJdbcRepository.DonationItemLineRollup roll = adminDonationJdbcRepository.rollupDonationItemLines(donationId);
        if (roll.openActiveLines() > 0) {
            return;
        }
        String target = roll.confirmedLines() > 0 ? "CONFIRMED" : "REJECTED";
        if (volunteerUserIdOrNull != null) {
            int u = adminDonationJdbcRepository.updateDonationStatusForVolunteer(volunteerUserIdOrNull, donationId, target);
            if (u == 0) {
                throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không đồng bộ được trạng thái phiếu.");
            }
        } else {
            adminDonationJdbcRepository.updateDonationStatus(donationId, target);
        }
    }

    @Transactional
    public int updateItemPledgedQty(UUID donationId, UUID itemId, Double pledgedQty) {
        double normalized = pledgedQty == null ? 0d : Math.max(0d, pledgedQty);
        int updated = adminDonationJdbcRepository.updateItemPledgedQty(donationId, itemId, normalized);
        syncDonationAggregateStatusAfterLineChange(donationId, null);
        return updated;
    }

    @Transactional
    public int updateItemPledgedQtyForVolunteer(UUID userId, UUID donationId, UUID itemId, Double pledgedQty) {
        double normalized = pledgedQty == null ? 0d : Math.max(0d, pledgedQty);
        int updated = adminDonationJdbcRepository.updateItemPledgedQtyForVolunteer(userId, donationId, itemId, normalized);
        if (updated == 0) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy hạng mục trong phạm vi được giao");
        }
        syncDonationAggregateStatusAfterLineChange(donationId, userId);
        return updated;
    }
}

