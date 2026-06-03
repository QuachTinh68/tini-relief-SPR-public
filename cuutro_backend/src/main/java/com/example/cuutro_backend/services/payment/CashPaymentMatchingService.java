package com.example.cuutro_backend.services.payment;

import java.math.BigDecimal;
import java.sql.Timestamp;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.cuutro_backend.config.BankLedgerProperties;
import com.example.cuutro_backend.dtos.donggop.CashPaymentStatusResponse;
import com.example.cuutro_backend.services.bankledger.BankLedgerService;
import com.example.cuutro_backend.utils.CounterpartyNameParser;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class CashPaymentMatchingService {
    private static final Logger log = LoggerFactory.getLogger(CashPaymentMatchingService.class);
    private static final ZoneId VN = ZoneId.of("Asia/Ho_Chi_Minh");

    private final JdbcTemplate jdbcTemplate;
    private final BankLedgerProperties bankLedgerProperties;
    private final BankLedgerService bankLedgerService;

    /**
     * Đồng bộ sao kê rồi thử khớp các khoản CK tiền đang PENDING của chiến dịch.
     */
    @Transactional
    public int matchPendingForCampaign(UUID campaignId) {
        if (campaignId == null) {
            return 0;
        }
        String account = bankLedgerProperties.receiveAccountNumber();
        if (account.isBlank()) {
            log.debug("Không cấu hình receive-account-number, bỏ qua đối soát CK");
            return 0;
        }

        try {
            bankLedgerService.refreshAndList(Optional.of(account), 500);
        } catch (Exception e) {
            log.debug("Đồng bộ sao kê trước khi đối soát thất bại: {}", e.getMessage());
        }

        String pendingSql = """
                select t.id as payment_id, t.dong_gop_id, t.amount, t.bank_ref
                from giao_dich_tien t
                join dong_gop d on d.id = t.dong_gop_id
                where d.chien_dich_id = ?
                  and cast(t.status as text) = 'PENDING'
                  and t.bank_ref is not null
                  and trim(t.bank_ref) <> ''
                """;

        List<PendingPayment> pending = jdbcTemplate.query(
                pendingSql,
                (rs, rn) -> new PendingPayment(
                        rs.getObject("payment_id", UUID.class),
                        rs.getObject("dong_gop_id", UUID.class),
                        rs.getBigDecimal("amount"),
                        rs.getString("bank_ref")
                ),
                campaignId
        );

        int matched = 0;
        OffsetDateTime now = OffsetDateTime.now();
        for (PendingPayment p : pending) {
            if (p.amount == null || p.bankRef == null) {
                continue;
            }
            String finder = """
                    select mo_ta, thoi_diem
                    from lich_su_bien_dong_tk
                    where so_tai_khoan = ?
                      and mo_ta ilike concat('%', ?, '%')
                      and so_tien = ?
                    order by thoi_diem desc
                    limit 1
                    """;
            List<Map<String, Object>> hits = jdbcTemplate.queryForList(
                    finder,
                    account,
                    p.bankRef,
                    p.amount
            );
            if (hits.isEmpty()) {
                continue;
            }
            Map<String, Object> row = hits.get(0);
            String moTa = row.get("mo_ta") != null ? row.get("mo_ta").toString() : null;
            Object thoiDiem = row.get("thoi_diem");
            OffsetDateTime paidAt = toOffset(thoiDiem, now);
            String counterparty = CounterpartyNameParser.fromMoTa(moTa);

            String updPay = """
                    update giao_dich_tien
                    set status = cast(? as payment_status),
                        paid_at = ?::timestamptz,
                        verified_at = ?::timestamptz,
                        counterparty_name = ?
                    where id = ?
                      and cast(status as text) = 'PENDING'
                    """;
            int u = jdbcTemplate.update(
                    updPay,
                    "VERIFIED",
                    paidAt,
                    now,
                    counterparty,
                    p.paymentId
            );
            if (u > 0) {
                String updDg = """
                        update dong_gop
                        set status = cast(? as dong_gop_status)
                        where id = ?
                        """;
                jdbcTemplate.update(updDg, "CONFIRMED", p.dongGopId);
                jdbcTemplate.update("""
                        update dong_gop_item
                        set admin_line_status = 'CONFIRMED'
                        where dong_gop_id = ?
                          and kind = 'CASH'::need_kind
                        """, p.dongGopId);
                matched++;
            }
        }
        return matched;
    }

    @Transactional
    public CashPaymentStatusResponse refreshStatus(UUID donationId) {
        List<UUID> campaignIds = jdbcTemplate.query(
                "select chien_dich_id from dong_gop where id = ?",
                (rs, i) -> rs.getObject(1, UUID.class),
                donationId
        );
        UUID campaignId = campaignIds.isEmpty() ? null : campaignIds.get(0);
        if (campaignId == null) {
            return new CashPaymentStatusResponse(donationId, "NOT_FOUND", null, null);
        }
        matchPendingForCampaign(campaignId);

        String q = """
                select cast(t.status as text) as st,
                       t.counterparty_name as cn,
                       t.paid_at as paid_at
                from giao_dich_tien t
                where t.dong_gop_id = ?
                order by t.id
                limit 1
                """;
        List<CashPaymentStatusResponse> rows = jdbcTemplate.query(
                q,
                (rs, rn) -> {
                    String st = rs.getString("st");
                    String cn = rs.getString("cn");
                    var paid = rs.getObject("paid_at", OffsetDateTime.class);
                    return new CashPaymentStatusResponse(donationId, st, cn, paid);
                },
                donationId
        );
        if (rows.isEmpty()) {
            return new CashPaymentStatusResponse(donationId, "NO_PAYMENT", null, null);
        }
        return rows.get(0);
    }

    private static OffsetDateTime toOffset(Object value, OffsetDateTime fallback) {
        if (value instanceof OffsetDateTime odt) {
            return odt;
        }
        if (value instanceof Timestamp ts) {
            return ts.toInstant().atZone(VN).toOffsetDateTime();
        }
        if (value instanceof java.util.Date d) {
            return d.toInstant().atZone(VN).toOffsetDateTime();
        }
        return fallback;
    }

    private record PendingPayment(UUID paymentId, UUID dongGopId, BigDecimal amount, String bankRef) {
    }
}
