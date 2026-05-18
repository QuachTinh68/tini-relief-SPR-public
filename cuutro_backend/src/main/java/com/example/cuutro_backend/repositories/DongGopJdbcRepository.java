package com.example.cuutro_backend.repositories;

import java.math.BigDecimal;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import com.example.cuutro_backend.dtos.donggop.DonationResponse;
import com.example.cuutro_backend.dtos.donggop.MyDonationSummaryResponse;

import lombok.RequiredArgsConstructor;

@Repository
@RequiredArgsConstructor
public class DongGopJdbcRepository {
    private final JdbcTemplate jdbcTemplate;

    public record OnsiteItemLineInput(
            UUID needId,
            String kind,
            BigDecimal qty,
            String unit,
            String note
    ) {
    }

    @Transactional
    public UUID insertCashDonation(
            UUID campaignId,
            UUID userId,
            boolean anonymous,
            String donorDisplayName,
            String message,
            UUID needId,
            BigDecimal amount
    ) {
        UUID dongGopId = UUID.randomUUID();
        String bankRef = "TN" + dongGopId.toString().replace("-", "").substring(0, 12).toUpperCase();
        OffsetDateTime now = OffsetDateTime.now();
        String storedDisplayName = anonymous ? null : donorDisplayName;

        String insertDongGop = """
                insert into dong_gop(id, chien_dich_id, user_id, is_anonymous, donor_display_name, message, status, created_at)
                values (?, ?, ?, ?, ?, ?, cast(? as dong_gop_status), ?)
                """;
        jdbcTemplate.update(
                insertDongGop,
                dongGopId,
                campaignId,
                userId,
                anonymous,
                storedDisplayName,
                message,
                "CONFIRMED",
                now
        );

        UUID dongGopItemId = UUID.randomUUID();
        String insertItem = """
                insert into dong_gop_item(id, dong_gop_id, nhu_cau_id, kind, pledged_amount, admin_line_status, donor_ship_confirmed_at)
                values (?, ?, ?, cast(? as need_kind), ?, 'CONFIRMED', now())
                """;
        jdbcTemplate.update(insertItem, dongGopItemId, dongGopId, needId, "CASH", amount);

        UUID giaoDichId = UUID.randomUUID();
        String insertPayment = """
                insert into giao_dich_tien(id, dong_gop_id, amount, method, bank_ref, status, paid_at, verified_at)
                values (?, ?, ?, cast(? as payment_method), ?, cast(? as payment_status), now(), now())
                """;
        jdbcTemplate.update(
                insertPayment,
                giaoDichId,
                dongGopId,
                amount,
                "BANK_TRANSFER",
                bankRef,
                "VERIFIED"
        );

        return dongGopId;
    }

    @Transactional
    public UUID insertItemDonation(UUID campaignId, UUID userId, boolean anonymous, String message, List<ItemLineInput> items, String kind) {
        UUID dongGopId = UUID.randomUUID();
        OffsetDateTime now = OffsetDateTime.now();

        String insertDongGop = """
                insert into dong_gop(id, chien_dich_id, user_id, is_anonymous, message, status, created_at)
                values (?, ?, ?, ?, ?, cast(? as dong_gop_status), ?)
                """;
        jdbcTemplate.update(
                insertDongGop,
                dongGopId,
                campaignId,
                userId,
                anonymous,
                message,
                "PLEDGED",
                now
        );

        String insertItem = """
                insert into dong_gop_item(id, dong_gop_id, nhu_cau_id, kind, ten_tu_do, pledged_qty, unit, note)
                values (?, ?, ?, cast(? as need_kind), ?, ?, ?, ?)
                """;
        for (ItemLineInput line : items) {
            UUID itemId = UUID.randomUUID();
            String freeName = line.note() == null || line.note().isBlank() ? "Đóng góp" : line.note().trim();
            jdbcTemplate.update(
                    insertItem,
                    itemId,
                    dongGopId,
                    line.needId(),
                    kind,
                    freeName,
                    line.qty(),
                    line.unit(),
                    line.note()
            );
        }

        return dongGopId;
    }

    @Transactional
    public UUID insertOnsiteDonation(
            UUID campaignId,
            boolean anonymous,
            String donorDisplayName,
            String message,
            List<OnsiteItemLineInput> items
    ) {
        UUID dongGopId = UUID.randomUUID();
        OffsetDateTime now = OffsetDateTime.now();
        String storedDisplayName = anonymous ? null : donorDisplayName;

        String insertDongGop = """
                insert into dong_gop(id, chien_dich_id, user_id, is_anonymous, donor_display_name, message, status, created_at)
                values (?, ?, null, ?, ?, ?, cast(? as dong_gop_status), ?)
                """;
        jdbcTemplate.update(
                insertDongGop,
                dongGopId,
                campaignId,
                anonymous,
                storedDisplayName,
                message,
                "CONFIRMED",
                now
        );

        String insertCashItem = """
                insert into dong_gop_item(id, dong_gop_id, nhu_cau_id, kind, pledged_amount, admin_line_status, donor_ship_confirmed_at)
                values (?, ?, ?, 'CASH'::need_kind, ?, 'CONFIRMED', now())
                """;
        String insertQtyItem = """
                insert into dong_gop_item(id, dong_gop_id, nhu_cau_id, kind, ten_tu_do, pledged_qty, unit, note, admin_line_status, donor_ship_confirmed_at)
                values (
                  ?, ?, ?, cast(? as need_kind),
                  (select coalesce(vp.name, n.ten_tu_do, 'Hạng mục')
                   from nhu_cau n
                   left join vat_pham vp on vp.id = n.vat_pham_id
                   where n.id = ?),
                  ?, ?, ?, 'CONFIRMED', now()
                )
                """;
        String insertCashPayment = """
                insert into giao_dich_tien(id, dong_gop_id, amount, method, bank_ref, status, paid_at, verified_at)
                values (?, ?, ?, cast(? as payment_method), ?, cast(? as payment_status), now(), now())
                """;

        for (OnsiteItemLineInput line : items) {
            String kind = line == null ? null : line.kind();
            String upper = kind == null ? "" : kind.trim().toUpperCase();
            // DB enum need_kind có thể không có SERVICE; map để tránh lỗi cast.
            if ("SERVICE".equals(upper)) {
                upper = "ASSET";
            }
            UUID itemId = UUID.randomUUID();
            if ("CASH".equals(upper)) {
                jdbcTemplate.update(
                        insertCashItem,
                        itemId,
                        dongGopId,
                        line.needId(),
                        line.qty()
                );
                jdbcTemplate.update(
                        insertCashPayment,
                        UUID.randomUUID(),
                        dongGopId,
                        line.qty(),
                        "BANK_TRANSFER",
                        "ONSITE-" + itemId.toString().replace("-", "").substring(0, 12).toUpperCase(),
                        "VERIFIED"
                );
            } else {
                jdbcTemplate.update(
                        insertQtyItem,
                        itemId,
                        dongGopId,
                        line.needId(),
                        upper,
                        line.needId(),
                        line.qty(),
                        line.unit(),
                        line.note()
                );
            }
        }

        return dongGopId;
    }

    public List<DonationResponse> findMyDonations(UUID userId) {
        String sql = """
                select
                  d.id as donation_id,
                  d.chien_dich_id as campaign_id,
                  c.name as campaign_name,
                  cast(c.status as text) as campaign_status,
                  d.user_id as user_id,
                  d.is_anonymous as is_anonymous,
                  cast(d.status as text) as donation_status,
                  d.message as message,
                  d.created_at as created_at,
                  t.amount as cash_amount,
                  cast(t.status as text) as cash_status,
                  di.id as item_id,
                  di.nhu_cau_id as need_id,
                  cast(di.kind as text) as need_kind,
                  coalesce(vp.name, nc.ten_tu_do, di.ten_tu_do, 'Nhu cầu') as need_name,
                  di.pledged_qty as pledged_qty,
                  coalesce(di.unit, nc.unit) as unit,
                  nc.estimated_unit_value as estimated_unit_value,
                  di.note as note,
                  coalesce(di.admin_line_status, 'PENDING') as admin_line_status,
                  di.donor_ship_confirmed_at as donor_ship_confirmed_at
                from dong_gop d
                left join chien_dich c on c.id = d.chien_dich_id
                left join giao_dich_tien t on t.dong_gop_id = d.id
                left join dong_gop_item di on di.dong_gop_id = d.id
                left join nhu_cau nc on nc.id = di.nhu_cau_id
                left join vat_pham vp on vp.id = nc.vat_pham_id
                where d.user_id = ?
                order by d.created_at desc, di.id asc
                """;

        List<MyDonationRow> rows = jdbcTemplate.query(sql, myDonationRowMapper(), userId);

        Map<UUID, DonationAggregate> agg = new LinkedHashMap<>();
        for (MyDonationRow r : rows) {
            DonationAggregate a = agg.computeIfAbsent(r.donationId(), id -> new DonationAggregate(r));
            if (r.itemId() != null) {
                BigDecimal qty = r.pledgedQty() == null ? BigDecimal.ZERO : r.pledgedQty();
                BigDecimal unitValue = r.estimatedUnitValue() == null ? BigDecimal.ZERO : r.estimatedUnitValue();
                BigDecimal estValue = qty.multiply(unitValue);
                a.items.add(new DonationResponse.ItemLine(
                        r.itemId(),
                        r.needId(),
                        r.needKind(),
                        r.needName(),
                        r.pledgedQty(),
                        r.unit(),
                        r.estimatedUnitValue(),
                        estValue,
                        r.note(),
                        r.adminLineStatus(),
                        r.donorShipConfirmedAt()
                ));
            }
        }

        return agg.values().stream().map(DonationAggregate::toResponse).toList();
    }

    public MyDonationSummaryResponse findMyDonationSummary(UUID userId) {
        String sql = """
                with my_donations as (
                  select
                    d.id as donation_id,
                    d.chien_dich_id as campaign_id,
                    cast(d.status as text) as donation_status,
                    coalesce((
                      select sum(t.amount)
                      from giao_dich_tien t
                      where t.dong_gop_id = d.id
                    ), 0) as cash_amount
                  from dong_gop d
                  where d.user_id = ?
                ),
                item_values as (
                  select
                    di.dong_gop_id as donation_id,
                    coalesce(sum(coalesce(di.pledged_qty, 0) * coalesce(nc.estimated_unit_value, 0)), 0) as item_value
                  from dong_gop_item di
                  left join nhu_cau nc on nc.id = di.nhu_cau_id
                  group by di.dong_gop_id
                ),
                campaign_completion as (
                  select
                    md.campaign_id,
                    bool_and(md.donation_status in ('CONFIRMED', 'COMPLETED')) as campaign_completed
                  from my_donations md
                  where md.campaign_id is not null
                  group by md.campaign_id
                )
                select
                  coalesce(count(distinct md.campaign_id), 0) as total_campaigns,
                  coalesce(count(md.donation_id), 0) as total_turns,
                  coalesce(sum(case when md.donation_status in ('CONFIRMED', 'COMPLETED') then 0 else 1 end), 0) as processing_count,
                  coalesce(count(distinct case when cc.campaign_completed then cc.campaign_id else null end), 0) as completed_campaigns,
                  coalesce(sum(md.cash_amount + coalesce(iv.item_value, 0)), 0) as total_value
                from my_donations md
                left join item_values iv on iv.donation_id = md.donation_id
                left join campaign_completion cc on cc.campaign_id = md.campaign_id
                """;

        return jdbcTemplate.queryForObject(sql, (rs, rowNum) -> new MyDonationSummaryResponse(
                rs.getInt("total_campaigns"),
                rs.getInt("total_turns"),
                rs.getInt("processing_count"),
                rs.getInt("completed_campaigns"),
                rs.getBigDecimal("total_value")
        ), userId);
    }

    /**
     * Donor confirms shipment for one line only (dong_gop stays SCHEDULED until admin completes receipt workflow).
     */
    public int markDonationItemShippedByDonor(UUID donationId, UUID itemId, UUID userId) {
        return jdbcTemplate.update("""
                update dong_gop_item di
                set donor_ship_confirmed_at = now()
                from dong_gop d
                where di.id = ?
                  and di.dong_gop_id = ?
                  and d.id = di.dong_gop_id
                  and d.user_id = ?
                  and cast(d.status as text) = 'SCHEDULED'
                  and coalesce(di.pledged_qty, 0) > 0
                  and coalesce(di.admin_line_status, 'PENDING') = 'APPROVED'
                  and di.donor_ship_confirmed_at is null
                """,
                itemId,
                donationId,
                userId
        );
    }

    /**
     * Donor withdraws a pledged line before admin approval (status «Đã đăng ký»).
     */
    @Transactional
    public int cancelDonationItemRegistrationByDonor(UUID donationId, UUID itemId, UUID userId) {
        int updated = jdbcTemplate.update("""
                update dong_gop_item di
                set pledged_qty = 0,
                    admin_line_status = 'REJECTED'
                from dong_gop d
                where di.id = ?
                  and di.dong_gop_id = ?
                  and d.id = di.dong_gop_id
                  and d.user_id = ?
                  and cast(d.status as text) not in ('REJECTED', 'CANCELLED', 'CONFIRMED')
                  and cast(di.kind as text) <> 'CASH'
                  and coalesce(di.pledged_qty, 0) > 0
                  and coalesce(di.admin_line_status, 'PENDING') = 'PENDING'
                """,
                itemId,
                donationId,
                userId
        );
        if (updated > 0) {
            jdbcTemplate.update("""
                    update dong_gop dg
                    set status = cast('CANCELLED' as dong_gop_status)
                    where dg.id = ?
                      and cast(dg.status as text) not in ('REJECTED', 'CANCELLED', 'CONFIRMED')
                      and not exists (
                        select 1
                        from dong_gop_item di
                        where di.dong_gop_id = dg.id
                          and cast(di.kind as text) <> 'CASH'
                          and coalesce(di.pledged_qty, 0) > 0
                          and coalesce(di.admin_line_status, 'PENDING') not in ('REJECTED')
                      )
                    """,
                    donationId
            );
        }
        return updated;
    }

    private RowMapper<MyDonationRow> myDonationRowMapper() {
        return (rs, rowNum) -> toMyDonationRow(rs);
    }

    private MyDonationRow toMyDonationRow(ResultSet rs) throws SQLException {
        return new MyDonationRow(
                rs.getObject("donation_id", UUID.class),
                rs.getObject("campaign_id", UUID.class),
                rs.getString("campaign_name"),
                rs.getString("campaign_status"),
                rs.getObject("user_id", UUID.class),
                rs.getBoolean("is_anonymous"),
                rs.getString("donation_status"),
                rs.getString("message"),
                rs.getObject("created_at", OffsetDateTime.class),
                rs.getBigDecimal("cash_amount"),
                rs.getString("cash_status"),
                rs.getObject("item_id", UUID.class),
                rs.getObject("need_id", UUID.class),
                rs.getString("need_kind"),
                rs.getString("need_name"),
                rs.getBigDecimal("pledged_qty"),
                rs.getString("unit"),
                rs.getBigDecimal("estimated_unit_value"),
                rs.getString("note"),
                rs.getString("admin_line_status"),
                rs.getObject("donor_ship_confirmed_at", OffsetDateTime.class)
        );
    }

    private record MyDonationRow(
            UUID donationId,
            UUID campaignId,
            String campaignName,
            String campaignStatus,
            UUID userId,
            boolean anonymous,
            String donationStatus,
            String message,
            OffsetDateTime createdAt,
            BigDecimal cashAmount,
            String cashStatus,
            UUID itemId,
            UUID needId,
            String needKind,
            String needName,
            BigDecimal pledgedQty,
            String unit,
            BigDecimal estimatedUnitValue,
            String note,
            String adminLineStatus,
            OffsetDateTime donorShipConfirmedAt
    ) {
    }

    private static final class DonationAggregate {
        final UUID donationId;
        final UUID campaignId;
        final String campaignName;
        final String campaignStatus;
        final UUID userId;
        final boolean anonymous;
        final String status;
        final String message;
        final OffsetDateTime createdAt;
        final BigDecimal cashAmount;
        final String cashStatus;
        final List<DonationResponse.ItemLine> items = new ArrayList<>();

        DonationAggregate(MyDonationRow row) {
            this.donationId = row.donationId();
            this.campaignId = row.campaignId();
            this.campaignName = row.campaignName();
            this.campaignStatus = row.campaignStatus();
            this.userId = row.userId();
            this.anonymous = row.anonymous();
            this.status = row.donationStatus();
            this.message = row.message();
            this.createdAt = row.createdAt();
            this.cashAmount = row.cashAmount();
            this.cashStatus = row.cashStatus();
        }

        DonationResponse toResponse() {
            return new DonationResponse(
                    donationId,
                    campaignId,
                    campaignName,
                    campaignStatus,
                    userId,
                    anonymous,
                    status,
                    message,
                    createdAt,
                    cashAmount,
                    cashStatus,
                    items
            );
        }
    }

    public record ItemLineInput(UUID needId, BigDecimal qty, String unit, String note) {
    }
}

