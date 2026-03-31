package com.example.cuutro_backend.services.donggop;

import java.time.OffsetDateTime;
import java.util.UUID;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.cuutro_backend.dtos.admin.donations.AdminDonationDtos;
import com.example.cuutro_backend.repositories.AdminDonationJdbcRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class DongGopAdminService {
    private final JdbcTemplate jdbcTemplate;
    private final AdminDonationJdbcRepository adminDonationJdbcRepository;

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

    public AdminDonationDtos.DonationDetailResponse getDonationDetail(UUID donationId) {
        return adminDonationJdbcRepository.findDonationDetail(donationId);
    }

    @Transactional
    public int confirmDonation(UUID donationId) {
        return adminDonationJdbcRepository.updateDonationStatus(donationId, "CONFIRMED");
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
        return adminDonationJdbcRepository.updateDonationStatus(donationId, statusCode);
    }

    @Transactional
    public int updateItemPledgedQty(UUID donationId, UUID itemId, Double pledgedQty) {
        double normalized = pledgedQty == null ? 0d : Math.max(0d, pledgedQty);
        return adminDonationJdbcRepository.updateItemPledgedQty(donationId, itemId, normalized);
    }
}

