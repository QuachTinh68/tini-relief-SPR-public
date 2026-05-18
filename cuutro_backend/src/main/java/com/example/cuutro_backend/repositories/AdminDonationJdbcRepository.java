package com.example.cuutro_backend.repositories;

import java.math.BigDecimal;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import com.example.cuutro_backend.dtos.admin.donations.AdminDonationDtos;

import lombok.RequiredArgsConstructor;

@Repository
@RequiredArgsConstructor
public class AdminDonationJdbcRepository {
    private final JdbcTemplate jdbcTemplate;

    public AdminDonationDtos.ProcessStats queryProcessStats() {
        Long pendingCount = jdbcTemplate.queryForObject("""
                select count(*)
                from dong_gop
                where status in ('PLEDGED', 'NEED_MORE_INFO', 'PAID_PENDING_CONFIRM')
                """, Long.class);
        Long shippingCount = jdbcTemplate.queryForObject("""
                select count(*)
                from dong_gop
                where status in ('SCHEDULED', 'RECEIVED_PENDING_CONFIRM')
                """, Long.class);
        Long completedCount = jdbcTemplate.queryForObject("""
                select count(*)
                from dong_gop
                where status in ('CONFIRMED')
                """, Long.class);
        Long rejectedCount = jdbcTemplate.queryForObject("""
                select count(*)
                from dong_gop
                where status in ('REJECTED', 'CANCELLED')
                """, Long.class);

        BigDecimal todayAmount = jdbcTemplate.queryForObject("""
                select coalesce(sum(g.amount), 0)
                from giao_dich_tien g
                where g.status = 'VERIFIED'
                  and g.paid_at >= date_trunc('day', now())
                  and g.paid_at < date_trunc('day', now()) + interval '1 day'
                """, BigDecimal.class);

        return new AdminDonationDtos.ProcessStats(
                todayAmount == null ? 0L : todayAmount.longValue(),
                pendingCount == null ? 0L : pendingCount,
                shippingCount == null ? 0L : shippingCount,
                completedCount == null ? 0L : completedCount,
                rejectedCount == null ? 0L : rejectedCount
        );
    }

    public long countProcessTickets(String tab, String supportKind, String q) {
        String sql = """
                select count(*)
                from (
                  select dg.id
                  from dong_gop dg
                  left join dong_gop_item di on di.dong_gop_id = dg.id
                  left join chien_dich cd on cd.id = dg.chien_dich_id
                  left join users u on u.id = dg.user_id
                  where %s
                    and %s
                    and (
                      ? = ''
                      or cast(dg.id as text) ilike concat('%%', ?, '%%')
                      or coalesce(u.full_name, '') ilike concat('%%', ?, '%%')
                      or coalesce(cd.name, '') ilike concat('%%', ?, '%%')
                    )
                  group by dg.id
                ) t
                """.formatted(statusWhereClause("dg.status", tab), kindWhereClause("di.kind", supportKind));
        Long total = jdbcTemplate.queryForObject(sql, Long.class, safeQ(q), safeQ(q), safeQ(q), safeQ(q));
        return total == null ? 0L : total;
    }

    public long countProcessTicketsForVolunteer(UUID userId, String tab, String supportKind, String q) {
        String sql = """
                select count(*)
                from (
                  select dg.id
                  from dong_gop dg
                  left join dong_gop_item di on di.dong_gop_id = dg.id
                  left join chien_dich cd on cd.id = dg.chien_dich_id
                  left join users u on u.id = dg.user_id
                  where %s
                    and %s
                    and exists (
                      select 1
                      from diem_tap_ket dtk
                      left join chien_dich_diem_tap_ket cdtk on cdtk.diem_tap_ket_id = dtk.id
                      join users me on me.id = ?
                      where regexp_replace(coalesce(dtk.contact_phone, ''), '[^0-9]', '', 'g')
                            = regexp_replace(coalesce(me.phone, ''), '[^0-9]', '', 'g')
                        and (
                          cdtk.chien_dich_id = dg.chien_dich_id
                          or dtk.chien_dich_id = dg.chien_dich_id
                        )
                    )
                    and (
                      ? = ''
                      or cast(dg.id as text) ilike concat('%%', ?, '%%')
                      or coalesce(u.full_name, '') ilike concat('%%', ?, '%%')
                      or coalesce(cd.name, '') ilike concat('%%', ?, '%%')
                    )
                  group by dg.id
                ) t
                """.formatted(statusWhereClause("dg.status", tab), kindWhereClause("di.kind", supportKind));
        Long total = jdbcTemplate.queryForObject(sql, Long.class, userId, safeQ(q), safeQ(q), safeQ(q), safeQ(q));
        return total == null ? 0L : total;
    }

    public List<AdminDonationDtos.ProcessTicket> queryProcessTickets(String tab, String supportKind, String q, int page, int size) {
        String sql = """
                with donation_page as (
                  select dg.id
                  from dong_gop dg
                  left join dong_gop_item di on di.dong_gop_id = dg.id
                  left join chien_dich cd on cd.id = dg.chien_dich_id
                  left join users u on u.id = dg.user_id
                  where %s
                    and %s
                    and (
                      ? = ''
                      or cast(dg.id as text) ilike concat('%%', ?, '%%')
                      or coalesce(u.full_name, '') ilike concat('%%', ?, '%%')
                      or coalesce(cd.name, '') ilike concat('%%', ?, '%%')
                    )
                  group by dg.id
                  order by max(dg.created_at) desc
                  offset ?
                  limit ?
                )
                select
                  dg.id as donation_id,
                  ('DG-' || to_char(dg.created_at, 'YYYY') || '-' || upper(substr(replace(cast(dg.id as text), '-', ''), 1, 6))) as donation_code,
                  coalesce(case when dg.is_anonymous then 'Người ủng hộ ẩn danh' end, u.full_name, dg.donor_display_name, 'Người ủng hộ') as donor_name,
                  dg.chien_dich_id as campaign_id,
                  coalesce(cd.name, 'Chiến dịch') as campaign_name,
                  cast(dg.status as text) as status_code,
                  to_char(dg.created_at, 'DD/MM/YYYY HH24:MI') as created_at,
                  coalesce(dg.message, '') as note,
                  di.id as item_id,
                  cast(di.kind as text) as kind_code,
                  coalesce(vp.name, nc.ten_tu_do, di.ten_tu_do, 'Hạng mục') as item_name,
                  di.pledged_qty as pledged_qty,
                  coalesce(di.unit, nc.unit, '') as unit
                from donation_page dp
                join dong_gop dg on dg.id = dp.id
                left join users u on u.id = dg.user_id
                left join chien_dich cd on cd.id = dg.chien_dich_id
                left join dong_gop_item di on di.dong_gop_id = dg.id
                left join nhu_cau nc on nc.id = di.nhu_cau_id
                left join vat_pham vp on vp.id = nc.vat_pham_id
                where di.id is not null
                order by dg.created_at desc, di.id asc
                """.formatted(statusWhereClause("dg.status", tab), kindWhereClause("di.kind", supportKind));

        List<Row> rows = jdbcTemplate.query(
                sql,
                (rs, rowNum) -> mapProcessRow(rs),
                safeQ(q), safeQ(q), safeQ(q), safeQ(q),
                Math.max(0, page) * Math.max(1, size),
                Math.max(1, size)
        );

        Map<UUID, TicketBuilder> map = new LinkedHashMap<>();
        for (Row row : rows) {
            TicketBuilder builder = map.computeIfAbsent(row.donationId(), id -> new TicketBuilder(row));
            builder.items.add(new AdminDonationDtos.ProcessTicketItem(
                    row.itemId(),
                    row.kindCode(),
                    row.itemName(),
                    row.pledgedQty(),
                    row.unit()
            ));
            builder.supportKinds.add(row.kindCode());
        }
        return map.values().stream().map(TicketBuilder::build).toList();
    }

    public List<AdminDonationDtos.ProcessTicket> queryProcessTicketsForVolunteer(UUID userId, String tab, String supportKind, String q, int page, int size) {
        String sql = """
                with donation_page as (
                  select dg.id
                  from dong_gop dg
                  left join dong_gop_item di on di.dong_gop_id = dg.id
                  left join chien_dich cd on cd.id = dg.chien_dich_id
                  left join users u on u.id = dg.user_id
                  where %s
                    and %s
                    and exists (
                      select 1
                      from diem_tap_ket dtk
                      left join chien_dich_diem_tap_ket cdtk on cdtk.diem_tap_ket_id = dtk.id
                      join users me on me.id = ?
                      where regexp_replace(coalesce(dtk.contact_phone, ''), '[^0-9]', '', 'g')
                            = regexp_replace(coalesce(me.phone, ''), '[^0-9]', '', 'g')
                        and (
                          cdtk.chien_dich_id = dg.chien_dich_id
                          or dtk.chien_dich_id = dg.chien_dich_id
                        )
                    )
                    and (
                      ? = ''
                      or cast(dg.id as text) ilike concat('%%', ?, '%%')
                      or coalesce(u.full_name, '') ilike concat('%%', ?, '%%')
                      or coalesce(cd.name, '') ilike concat('%%', ?, '%%')
                    )
                  group by dg.id
                  order by max(dg.created_at) desc
                  offset ?
                  limit ?
                )
                select
                  dg.id as donation_id,
                  ('DG-' || to_char(dg.created_at, 'YYYY') || '-' || upper(substr(replace(cast(dg.id as text), '-', ''), 1, 6))) as donation_code,
                  coalesce(case when dg.is_anonymous then 'Người ủng hộ ẩn danh' end, u.full_name, dg.donor_display_name, 'Người ủng hộ') as donor_name,
                  dg.chien_dich_id as campaign_id,
                  coalesce(cd.name, 'Chiến dịch') as campaign_name,
                  cast(dg.status as text) as status_code,
                  to_char(dg.created_at, 'DD/MM/YYYY HH24:MI') as created_at,
                  coalesce(dg.message, '') as note,
                  di.id as item_id,
                  cast(di.kind as text) as kind_code,
                  coalesce(vp.name, nc.ten_tu_do, di.ten_tu_do, 'Hạng mục') as item_name,
                  di.pledged_qty as pledged_qty,
                  coalesce(di.unit, nc.unit, '') as unit
                from donation_page dp
                join dong_gop dg on dg.id = dp.id
                left join users u on u.id = dg.user_id
                left join chien_dich cd on cd.id = dg.chien_dich_id
                left join dong_gop_item di on di.dong_gop_id = dg.id
                left join nhu_cau nc on nc.id = di.nhu_cau_id
                left join vat_pham vp on vp.id = nc.vat_pham_id
                where di.id is not null
                order by dg.created_at desc, di.id asc
                """.formatted(statusWhereClause("dg.status", tab), kindWhereClause("di.kind", supportKind));

        List<Row> rows = jdbcTemplate.query(
                sql,
                (rs, rowNum) -> mapProcessRow(rs),
                userId,
                safeQ(q), safeQ(q), safeQ(q), safeQ(q),
                Math.max(0, page) * Math.max(1, size),
                Math.max(1, size)
        );

        Map<UUID, TicketBuilder> map = new LinkedHashMap<>();
        for (Row row : rows) {
            TicketBuilder builder = map.computeIfAbsent(row.donationId(), id -> new TicketBuilder(row));
            builder.items.add(new AdminDonationDtos.ProcessTicketItem(
                    row.itemId(),
                    row.kindCode(),
                    row.itemName(),
                    row.pledgedQty(),
                    row.unit()
            ));
            builder.supportKinds.add(row.kindCode());
        }
        return map.values().stream().map(TicketBuilder::build).toList();
    }

    public AdminDonationDtos.CashStats queryCashStats() {
        Long todayCount = jdbcTemplate.queryForObject("""
                select count(*)
                from giao_dich_tien g
                where g.status = 'VERIFIED'
                  and g.paid_at >= date_trunc('day', now())
                  and g.paid_at < date_trunc('day', now()) + interval '1 day'
                """, Long.class);
        Long sevenCount = jdbcTemplate.queryForObject("""
                select count(*)
                from giao_dich_tien g
                where g.status = 'VERIFIED'
                  and g.paid_at >= now() - interval '7 days'
                """, Long.class);
        BigDecimal sevenAmount = jdbcTemplate.queryForObject("""
                select coalesce(sum(g.amount), 0)
                from giao_dich_tien g
                where g.status = 'VERIFIED'
                  and g.paid_at >= now() - interval '7 days'
                """, BigDecimal.class);
        return new AdminDonationDtos.CashStats(
                todayCount == null ? 0L : todayCount,
                sevenCount == null ? 0L : sevenCount,
                sevenAmount == null ? 0L : sevenAmount.longValue()
        );
    }

    public long countCashRows(String q, String dateFrom, String dateTo) {
        String sql = """
                select count(*)
                from giao_dich_tien g
                join dong_gop dg on dg.id = g.dong_gop_id
                left join users u on u.id = dg.user_id
                left join chien_dich cd on cd.id = dg.chien_dich_id
                where g.status in ('PENDING', 'VERIFIED', 'REJECTED')
                  and (? = '' or coalesce(cast(g.paid_at as date)::text, '') >= ?)
                  and (? = '' or coalesce(cast(g.paid_at as date)::text, '') <= ?)
                  and (
                    ? = ''
                    or cast(g.dong_gop_id as text) ilike concat('%%', ?, '%%')
                    or coalesce(u.full_name, '') ilike concat('%%', ?, '%%')
                    or coalesce(cd.name, '') ilike concat('%%', ?, '%%')
                    or coalesce(g.bank_ref, '') ilike concat('%%', ?, '%%')
                  )
                """;
        Long total = jdbcTemplate.queryForObject(
                sql,
                Long.class,
                safeDate(dateFrom), safeDate(dateFrom),
                safeDate(dateTo), safeDate(dateTo),
                safeQ(q), safeQ(q), safeQ(q), safeQ(q), safeQ(q)
        );
        return total == null ? 0L : total;
    }

    public long countCashRowsForVolunteer(UUID userId, String q, String dateFrom, String dateTo) {
        String sql = """
                select count(*)
                from giao_dich_tien g
                join dong_gop dg on dg.id = g.dong_gop_id
                left join users u on u.id = dg.user_id
                left join chien_dich cd on cd.id = dg.chien_dich_id
                where g.status in ('PENDING', 'VERIFIED', 'REJECTED')
                  and exists (
                    select 1
                    from diem_tap_ket dtk
                    left join chien_dich_diem_tap_ket cdtk on cdtk.diem_tap_ket_id = dtk.id
                    join users me on me.id = ?
                    where regexp_replace(coalesce(dtk.contact_phone, ''), '[^0-9]', '', 'g')
                          = regexp_replace(coalesce(me.phone, ''), '[^0-9]', '', 'g')
                      and (
                        cdtk.chien_dich_id = dg.chien_dich_id
                        or dtk.chien_dich_id = dg.chien_dich_id
                      )
                  )
                  and (? = '' or coalesce(cast(g.paid_at as date)::text, '') >= ?)
                  and (? = '' or coalesce(cast(g.paid_at as date)::text, '') <= ?)
                  and (
                    ? = ''
                    or cast(g.dong_gop_id as text) ilike concat('%%', ?, '%%')
                    or coalesce(u.full_name, '') ilike concat('%%', ?, '%%')
                    or coalesce(cd.name, '') ilike concat('%%', ?, '%%')
                    or coalesce(g.bank_ref, '') ilike concat('%%', ?, '%%')
                  )
                """;
        Long total = jdbcTemplate.queryForObject(
                sql,
                Long.class,
                userId,
                safeDate(dateFrom), safeDate(dateFrom),
                safeDate(dateTo), safeDate(dateTo),
                safeQ(q), safeQ(q), safeQ(q), safeQ(q), safeQ(q)
        );
        return total == null ? 0L : total;
    }

    public List<AdminDonationDtos.CashRow> queryCashRows(String q, String dateFrom, String dateTo, int page, int size) {
        String sql = """
                select
                  dg.id as donation_id,
                  ('DG-' || to_char(dg.created_at, 'YYYY') || '-' || upper(substr(replace(cast(dg.id as text), '-', ''), 1, 6))) as donation_code,
                  coalesce(case when dg.is_anonymous then 'Người ủng hộ ẩn danh' end, u.full_name, dg.donor_display_name, 'Người ủng hộ') as donor_name,
                  dg.chien_dich_id as campaign_id,
                  coalesce(cd.name, 'Chiến dịch') as campaign_name,
                  coalesce(g.amount, 0) as amount,
                  cast(g.status as text) as payment_status_code,
                  coalesce(to_char(g.paid_at, 'DD/MM/YYYY HH24:MI'), '-') as paid_at
                from giao_dich_tien g
                join dong_gop dg on dg.id = g.dong_gop_id
                left join users u on u.id = dg.user_id
                left join chien_dich cd on cd.id = dg.chien_dich_id
                where g.status in ('PENDING', 'VERIFIED', 'REJECTED')
                  and (? = '' or coalesce(cast(g.paid_at as date)::text, '') >= ?)
                  and (? = '' or coalesce(cast(g.paid_at as date)::text, '') <= ?)
                  and (
                    ? = ''
                    or cast(g.dong_gop_id as text) ilike concat('%%', ?, '%%')
                    or coalesce(u.full_name, '') ilike concat('%%', ?, '%%')
                    or coalesce(cd.name, '') ilike concat('%%', ?, '%%')
                    or coalesce(g.bank_ref, '') ilike concat('%%', ?, '%%')
                  )
                order by coalesce(g.paid_at, dg.created_at) desc
                offset ?
                limit ?
                """;
        return jdbcTemplate.query(
                sql,
                (rs, rowNum) -> new AdminDonationDtos.CashRow(
                        rs.getObject("donation_id", UUID.class),
                        rs.getString("donation_code"),
                        rs.getString("donor_name"),
                        rs.getObject("campaign_id", UUID.class),
                        rs.getString("campaign_name"),
                        rs.getLong("amount"),
                        rs.getString("payment_status_code"),
                        rs.getString("paid_at")
                ),
                safeDate(dateFrom), safeDate(dateFrom),
                safeDate(dateTo), safeDate(dateTo),
                safeQ(q), safeQ(q), safeQ(q), safeQ(q), safeQ(q),
                Math.max(0, page) * Math.max(1, size),
                Math.max(1, size)
        );
    }

    public List<AdminDonationDtos.CashRow> queryCashRowsForVolunteer(UUID userId, String q, String dateFrom, String dateTo, int page, int size) {
        String sql = """
                select
                  dg.id as donation_id,
                  ('DG-' || to_char(dg.created_at, 'YYYY') || '-' || upper(substr(replace(cast(dg.id as text), '-', ''), 1, 6))) as donation_code,
                  coalesce(case when dg.is_anonymous then 'Người ủng hộ ẩn danh' end, u.full_name, dg.donor_display_name, 'Người ủng hộ') as donor_name,
                  dg.chien_dich_id as campaign_id,
                  coalesce(cd.name, 'Chiến dịch') as campaign_name,
                  coalesce(g.amount, 0) as amount,
                  cast(g.status as text) as payment_status_code,
                  coalesce(to_char(g.paid_at, 'DD/MM/YYYY HH24:MI'), '-') as paid_at
                from giao_dich_tien g
                join dong_gop dg on dg.id = g.dong_gop_id
                left join users u on u.id = dg.user_id
                left join chien_dich cd on cd.id = dg.chien_dich_id
                where g.status in ('PENDING', 'VERIFIED', 'REJECTED')
                  and exists (
                    select 1
                    from diem_tap_ket dtk
                    left join chien_dich_diem_tap_ket cdtk on cdtk.diem_tap_ket_id = dtk.id
                    join users me on me.id = ?
                    where regexp_replace(coalesce(dtk.contact_phone, ''), '[^0-9]', '', 'g')
                          = regexp_replace(coalesce(me.phone, ''), '[^0-9]', '', 'g')
                      and (
                        cdtk.chien_dich_id = dg.chien_dich_id
                        or dtk.chien_dich_id = dg.chien_dich_id
                      )
                  )
                  and (? = '' or coalesce(cast(g.paid_at as date)::text, '') >= ?)
                  and (? = '' or coalesce(cast(g.paid_at as date)::text, '') <= ?)
                  and (
                    ? = ''
                    or cast(g.dong_gop_id as text) ilike concat('%%', ?, '%%')
                    or coalesce(u.full_name, '') ilike concat('%%', ?, '%%')
                    or coalesce(cd.name, '') ilike concat('%%', ?, '%%')
                    or coalesce(g.bank_ref, '') ilike concat('%%', ?, '%%')
                  )
                order by coalesce(g.paid_at, dg.created_at) desc
                offset ?
                limit ?
                """;
        return jdbcTemplate.query(
                sql,
                (rs, rowNum) -> new AdminDonationDtos.CashRow(
                        rs.getObject("donation_id", UUID.class),
                        rs.getString("donation_code"),
                        rs.getString("donor_name"),
                        rs.getObject("campaign_id", UUID.class),
                        rs.getString("campaign_name"),
                        rs.getLong("amount"),
                        rs.getString("payment_status_code"),
                        rs.getString("paid_at")
                ),
                userId,
                safeDate(dateFrom), safeDate(dateFrom),
                safeDate(dateTo), safeDate(dateTo),
                safeQ(q), safeQ(q), safeQ(q), safeQ(q), safeQ(q),
                Math.max(0, page) * Math.max(1, size),
                Math.max(1, size)
        );
    }

    public AdminDonationDtos.DonationDetailResponse findDonationDetail(UUID donationId) {
        List<AdminDonationDtos.DonationDetailItem> items = jdbcTemplate.query("""
                select
                  di.id as item_id,
                  cast(di.kind as text) as kind_code,
                  coalesce(vp.name, nc.ten_tu_do, di.ten_tu_do, 'Hạng mục') as item_name,
                  coalesce(di.admin_line_status, 'PENDING') as admin_line_status,
                  di.donor_ship_confirmed_at as donor_ship_confirmed_at,
                  case
                    when di.kind = 'CASH'::need_kind then coalesce(di.pledged_amount, 0)
                    else coalesce(di.pledged_qty, 0)
                  end as pledged_qty,
                  coalesce(di.unit, nc.unit, '') as unit,
                  case
                    when di.kind = 'CASH'::need_kind then coalesce(nc.required_amount, di.pledged_amount, 0)
                    else coalesce(nc.required_qty, di.pledged_qty, 0)
                  end as required_qty,
                  case
                    when di.kind = 'CASH'::need_kind then coalesce((
                      select sum(di2.pledged_amount)
                      from dong_gop_item di2
                      where di2.nhu_cau_id = di.nhu_cau_id
                        and di2.pledged_amount is not null
                    ), coalesce(di.pledged_amount, 0))
                    else coalesce((
                      select sum(di2.pledged_qty)
                      from dong_gop_item di2
                      where di2.nhu_cau_id = di.nhu_cau_id
                        and di2.pledged_qty is not null
                    ), coalesce(di.pledged_qty, 0))
                  end as registered_qty,
                  case
                    when di.kind = 'CASH'::need_kind then coalesce((
                      select sum(t.amount)
                      from giao_dich_tien t
                      where t.dong_gop_id = di.dong_gop_id
                        and cast(t.status as text) not in ('FAILED', 'CANCELLED')
                    ), 0)
                    else coalesce((
                      select sum(sub.line_qty)
                      from (
                        select
                          case
                            when coalesce((
                              select sum(coalesce(ti.received_qty, 0))
                              from tiep_nhan_item ti
                              where ti.dong_gop_item_id = di_sum.id
                            ), 0) > 0 then coalesce((
                              select sum(coalesce(ti.received_qty, 0))
                              from tiep_nhan_item ti
                              where ti.dong_gop_item_id = di_sum.id
                            ), 0)
                            when cast(d_sum.status as text) in ('CONFIRMED', 'COMPLETED') then coalesce(di_sum.pledged_qty, 0)
                            else 0
                          end as line_qty
                        from dong_gop_item di_sum
                        join dong_gop d_sum on d_sum.id = di_sum.dong_gop_id
                        where di_sum.nhu_cau_id = di.nhu_cau_id
                          and cast(d_sum.status as text) not in ('REJECTED', 'CANCELLED')
                      ) sub
                    ), 0)
                  end as received_qty
                from dong_gop_item di
                left join nhu_cau nc on nc.id = di.nhu_cau_id
                left join vat_pham vp on vp.id = nc.vat_pham_id
                where di.dong_gop_id = ?
                order by di.id
                """, (rs, rowNum) -> mapDonationDetailItem(rs), donationId);

        List<AdminDonationDtos.DonationDetailResponse> rows = jdbcTemplate.query("""
                select
                  dg.id as donation_id,
                  ('DG-' || to_char(dg.created_at, 'YYYY') || '-' || upper(substr(replace(cast(dg.id as text), '-', ''), 1, 6))) as donation_code,
                  cast(dg.status as text) as status_code,
                  coalesce(case when dg.is_anonymous then 'Người ủng hộ ẩn danh' end, u.full_name, dg.donor_display_name, 'Người ủng hộ') as donor_name,
                  coalesce(u.phone, '') as donor_phone,
                  dg.chien_dich_id as campaign_id,
                  coalesce(cd.name, 'Chiến dịch') as campaign_name,
                  to_char(dg.created_at, 'DD/MM/YYYY HH24:MI') as created_at,
                  coalesce(dg.message, '') as message
                from dong_gop dg
                left join users u on u.id = dg.user_id
                left join chien_dich cd on cd.id = dg.chien_dich_id
                where dg.id = ?
                """, (rs, rowNum) -> new AdminDonationDtos.DonationDetailResponse(
                rs.getObject("donation_id", UUID.class),
                rs.getString("donation_code"),
                rs.getString("status_code"),
                rs.getString("donor_name"),
                rs.getString("donor_phone"),
                rs.getObject("campaign_id", UUID.class),
                rs.getString("campaign_name"),
                rs.getString("created_at"),
                rs.getString("message"),
                items
        ), donationId);
        return rows.isEmpty() ? null : rows.get(0);
    }

    public AdminDonationDtos.DonationDetailResponse findDonationDetailForVolunteer(UUID userId, UUID donationId) {
        List<AdminDonationDtos.DonationDetailResponse> rows = jdbcTemplate.query("""
                select
                  dg.id as donation_id,
                  ('DG-' || to_char(dg.created_at, 'YYYY') || '-' || upper(substr(replace(cast(dg.id as text), '-', ''), 1, 6))) as donation_code,
                  cast(dg.status as text) as status_code,
                  coalesce(case when dg.is_anonymous then 'Người ủng hộ ẩn danh' end, u.full_name, dg.donor_display_name, 'Người ủng hộ') as donor_name,
                  coalesce(u.phone, '') as donor_phone,
                  dg.chien_dich_id as campaign_id,
                  coalesce(cd.name, 'Chiến dịch') as campaign_name,
                  to_char(dg.created_at, 'DD/MM/YYYY HH24:MI') as created_at,
                  coalesce(dg.message, '') as message
                from dong_gop dg
                left join users u on u.id = dg.user_id
                left join chien_dich cd on cd.id = dg.chien_dich_id
                where dg.id = ?
                  and exists (
                    select 1
                    from diem_tap_ket dtk
                    left join chien_dich_diem_tap_ket cdtk on cdtk.diem_tap_ket_id = dtk.id
                    join users me on me.id = ?
                    where regexp_replace(coalesce(dtk.contact_phone, ''), '[^0-9]', '', 'g')
                          = regexp_replace(coalesce(me.phone, ''), '[^0-9]', '', 'g')
                      and (
                        cdtk.chien_dich_id = dg.chien_dich_id
                        or dtk.chien_dich_id = dg.chien_dich_id
                      )
                  )
                """, (rs, rowNum) -> new AdminDonationDtos.DonationDetailResponse(
                rs.getObject("donation_id", UUID.class),
                rs.getString("donation_code"),
                rs.getString("status_code"),
                rs.getString("donor_name"),
                rs.getString("donor_phone"),
                rs.getObject("campaign_id", UUID.class),
                rs.getString("campaign_name"),
                rs.getString("created_at"),
                rs.getString("message"),
                List.of()
        ), donationId, userId);
        if (rows.isEmpty()) return null;

        List<AdminDonationDtos.DonationDetailItem> items = jdbcTemplate.query("""
                select
                  di.id as item_id,
                  cast(di.kind as text) as kind_code,
                  coalesce(vp.name, nc.ten_tu_do, di.ten_tu_do, 'Hạng mục') as item_name,
                  coalesce(di.admin_line_status, 'PENDING') as admin_line_status,
                  di.donor_ship_confirmed_at as donor_ship_confirmed_at,
                  case
                    when di.kind = 'CASH'::need_kind then coalesce(di.pledged_amount, 0)
                    else coalesce(di.pledged_qty, 0)
                  end as pledged_qty,
                  coalesce(di.unit, nc.unit, '') as unit,
                  case
                    when di.kind = 'CASH'::need_kind then coalesce(nc.required_amount, di.pledged_amount, 0)
                    else coalesce(nc.required_qty, di.pledged_qty, 0)
                  end as required_qty,
                  case
                    when di.kind = 'CASH'::need_kind then coalesce((
                      select sum(di2.pledged_amount)
                      from dong_gop_item di2
                      where di2.nhu_cau_id = di.nhu_cau_id
                        and di2.pledged_amount is not null
                    ), coalesce(di.pledged_amount, 0))
                    else coalesce((
                      select sum(di2.pledged_qty)
                      from dong_gop_item di2
                      where di2.nhu_cau_id = di.nhu_cau_id
                        and di2.pledged_qty is not null
                    ), coalesce(di.pledged_qty, 0))
                  end as registered_qty,
                  case
                    when di.kind = 'CASH'::need_kind then coalesce((
                      select sum(t.amount)
                      from giao_dich_tien t
                      where t.dong_gop_id = di.dong_gop_id
                        and cast(t.status as text) not in ('FAILED', 'CANCELLED')
                    ), 0)
                    else coalesce((
                      select sum(sub.line_qty)
                      from (
                        select
                          case
                            when coalesce((
                              select sum(coalesce(ti.received_qty, 0))
                              from tiep_nhan_item ti
                              where ti.dong_gop_item_id = di_sum.id
                            ), 0) > 0 then coalesce((
                              select sum(coalesce(ti.received_qty, 0))
                              from tiep_nhan_item ti
                              where ti.dong_gop_item_id = di_sum.id
                            ), 0)
                            when cast(d_sum.status as text) in ('CONFIRMED', 'COMPLETED') then coalesce(di_sum.pledged_qty, 0)
                            else 0
                          end as line_qty
                        from dong_gop_item di_sum
                        join dong_gop d_sum on d_sum.id = di_sum.dong_gop_id
                        where di_sum.nhu_cau_id = di.nhu_cau_id
                          and cast(d_sum.status as text) not in ('REJECTED', 'CANCELLED')
                      ) sub
                    ), 0)
                  end as received_qty
                from dong_gop_item di
                left join nhu_cau nc on nc.id = di.nhu_cau_id
                left join vat_pham vp on vp.id = nc.vat_pham_id
                where di.dong_gop_id = ?
                order by di.id
                """, (rs, rowNum) -> mapDonationDetailItem(rs), donationId);

        AdminDonationDtos.DonationDetailResponse base = rows.get(0);
        return new AdminDonationDtos.DonationDetailResponse(
                base.donationId(),
                base.donationCode(),
                base.statusCode(),
                base.donorName(),
                base.donorPhone(),
                base.campaignId(),
                base.campaignName(),
                base.createdAt(),
                base.message(),
                items
        );
    }

    public int updateDonationStatus(UUID donationId, String statusCode) {
        return jdbcTemplate.update("""
                update dong_gop
                set status = cast(? as dong_gop_status)
                where id = ?
                """, statusCode, donationId);
    }

    public int updateDonationStatusForVolunteer(UUID userId, UUID donationId, String statusCode) {
        return jdbcTemplate.update("""
                update dong_gop dg
                set status = cast(? as dong_gop_status)
                where dg.id = ?
                  and exists (
                    select 1
                    from diem_tap_ket dtk
                    left join chien_dich_diem_tap_ket cdtk on cdtk.diem_tap_ket_id = dtk.id
                    join users me on me.id = ?
                    where regexp_replace(coalesce(dtk.contact_phone, ''), '[^0-9]', '', 'g')
                          = regexp_replace(coalesce(me.phone, ''), '[^0-9]', '', 'g')
                      and (
                        cdtk.chien_dich_id = dg.chien_dich_id
                        or dtk.chien_dich_id = dg.chien_dich_id
                      )
                  )
                """, statusCode, donationId, userId);
    }

    public int updateItemPledgedQty(UUID donationId, UUID itemId, Double pledgedQty) {
        return jdbcTemplate.update("""
                update dong_gop_item
                set pledged_qty = ?,
                    admin_line_status = case
                      when ? <= 0 then 'REJECTED'
                      when admin_line_status = 'REJECTED' and ? > 0 then 'PENDING'
                      else admin_line_status
                    end
                where id = ?
                  and dong_gop_id = ?
                """, pledgedQty, pledgedQty, pledgedQty, itemId, donationId);
    }

    public int updateItemPledgedQtyForVolunteer(UUID userId, UUID donationId, UUID itemId, Double pledgedQty) {
        return jdbcTemplate.update("""
                update dong_gop_item di
                set pledged_qty = ?,
                    admin_line_status = case
                      when ? <= 0 then 'REJECTED'
                      when di.admin_line_status = 'REJECTED' and ? > 0 then 'PENDING'
                      else di.admin_line_status
                    end
                where di.id = ?
                  and di.dong_gop_id = ?
                  and exists (
                    select 1
                    from dong_gop dg
                    where dg.id = di.dong_gop_id
                      and exists (
                        select 1
                        from diem_tap_ket dtk
                        left join chien_dich_diem_tap_ket cdtk on cdtk.diem_tap_ket_id = dtk.id
                        join users me on me.id = ?
                        where regexp_replace(coalesce(dtk.contact_phone, ''), '[^0-9]', '', 'g')
                              = regexp_replace(coalesce(me.phone, ''), '[^0-9]', '', 'g')
                          and (
                            cdtk.chien_dich_id = dg.chien_dich_id
                            or dtk.chien_dich_id = dg.chien_dich_id
                          )
                      )
                  )
                """, pledgedQty, pledgedQty, pledgedQty, itemId, donationId, userId);
    }

    public String findDonationStatusCode(UUID donationId) {
        List<String> rows = jdbcTemplate.queryForList("select cast(status as text) from dong_gop where id = ?", String.class, donationId);
        return rows.isEmpty() ? null : rows.get(0);
    }

    public int advanceItemLineToApproved(UUID donationId, UUID itemId) {
        return jdbcTemplate.update("""
                update dong_gop_item
                set admin_line_status = 'APPROVED'
                where id = ?
                  and dong_gop_id = ?
                  and coalesce(pledged_qty, 0) > 0
                  and admin_line_status = 'PENDING'
                """, itemId, donationId);
    }

    public int advanceItemLineToApprovedForVolunteer(UUID userId, UUID donationId, UUID itemId) {
        return jdbcTemplate.update("""
                update dong_gop_item di
                set admin_line_status = 'APPROVED'
                where di.id = ?
                  and di.dong_gop_id = ?
                  and coalesce(di.pledged_qty, 0) > 0
                  and di.admin_line_status = 'PENDING'
                  and exists (
                    select 1
                    from dong_gop dg
                    where dg.id = di.dong_gop_id
                      and exists (
                        select 1
                        from diem_tap_ket dtk
                        left join chien_dich_diem_tap_ket cdtk on cdtk.diem_tap_ket_id = dtk.id
                        join users me on me.id = ?
                        where regexp_replace(coalesce(dtk.contact_phone, ''), '[^0-9]', '', 'g')
                              = regexp_replace(coalesce(me.phone, ''), '[^0-9]', '', 'g')
                          and (
                            cdtk.chien_dich_id = dg.chien_dich_id
                            or dtk.chien_dich_id = dg.chien_dich_id
                          )
                      )
                  )
                """, itemId, donationId, userId);
    }

    public int advanceItemLineToConfirmed(UUID donationId, UUID itemId) {
        return jdbcTemplate.update("""
                update dong_gop_item
                set admin_line_status = 'CONFIRMED'
                where id = ?
                  and dong_gop_id = ?
                  and coalesce(pledged_qty, 0) > 0
                  and admin_line_status = 'APPROVED'
                """, itemId, donationId);
    }

    public int advanceItemLineToConfirmedForVolunteer(UUID userId, UUID donationId, UUID itemId) {
        return jdbcTemplate.update("""
                update dong_gop_item di
                set admin_line_status = 'CONFIRMED'
                where di.id = ?
                  and di.dong_gop_id = ?
                  and coalesce(di.pledged_qty, 0) > 0
                  and di.admin_line_status = 'APPROVED'
                  and exists (
                    select 1
                    from dong_gop dg
                    where dg.id = di.dong_gop_id
                      and exists (
                        select 1
                        from diem_tap_ket dtk
                        left join chien_dich_diem_tap_ket cdtk on cdtk.diem_tap_ket_id = dtk.id
                        join users me on me.id = ?
                        where regexp_replace(coalesce(dtk.contact_phone, ''), '[^0-9]', '', 'g')
                              = regexp_replace(coalesce(me.phone, ''), '[^0-9]', '', 'g')
                          and (
                            cdtk.chien_dich_id = dg.chien_dich_id
                            or dtk.chien_dich_id = dg.chien_dich_id
                          )
                      )
                  )
                """, itemId, donationId, userId);
    }

    public int bulkApprovePendingItemLines(UUID donationId) {
        return jdbcTemplate.update("""
                update dong_gop_item
                set admin_line_status = 'APPROVED'
                where dong_gop_id = ?
                  and coalesce(pledged_qty, 0) > 0
                  and admin_line_status = 'PENDING'
                """, donationId);
    }

    public int bulkConfirmOpenApprovedLines(UUID donationId) {
        return jdbcTemplate.update("""
                update dong_gop_item
                set admin_line_status = 'CONFIRMED'
                where dong_gop_id = ?
                  and coalesce(pledged_qty, 0) > 0
                  and admin_line_status in ('PENDING', 'APPROVED')
                """, donationId);
    }

    public DonationItemLineRollup rollupDonationItemLines(UUID donationId) {
        List<DonationItemLineRollup> rows = jdbcTemplate.query("""
                        select
                          coalesce(sum(case
                            when coalesce(pledged_qty, 0) > 0
                              and admin_line_status not in ('CONFIRMED', 'REJECTED')
                            then 1 else 0 end), 0)::int as open_active,
                          coalesce(sum(case when admin_line_status = 'CONFIRMED' then 1 else 0 end), 0)::int as confirmed_lines
                        from dong_gop_item
                        where dong_gop_id = ?
                        """,
                (rs, rowNum) -> new DonationItemLineRollup(rs.getInt("open_active"), rs.getInt("confirmed_lines")),
                donationId);
        return rows.isEmpty() ? new DonationItemLineRollup(0, 0) : rows.get(0);
    }

    public record DonationItemLineRollup(int openActiveLines, int confirmedLines) {}

    private AdminDonationDtos.DonationDetailItem mapDonationDetailItem(ResultSet rs) throws SQLException {
        double pledgedQty = rs.getBigDecimal("pledged_qty") == null ? 0d : rs.getBigDecimal("pledged_qty").doubleValue();
        double requiredQty = rs.getBigDecimal("required_qty") == null ? 0d : rs.getBigDecimal("required_qty").doubleValue();
        double registeredQty = rs.getBigDecimal("registered_qty") == null ? 0d : rs.getBigDecimal("registered_qty").doubleValue();
        long receivedQty = rs.getBigDecimal("received_qty") == null ? 0L : Math.max(0L, Math.round(rs.getBigDecimal("received_qty").doubleValue()));
        long missingQty = Math.max(0L, Math.round(requiredQty - receivedQty - registeredQty));
        int progressPercent = requiredQty > 0
                ? (int) Math.min(100, Math.round((receivedQty * 100d) / requiredQty))
                : 0;
        String adminLine = rs.getString("admin_line_status");
        if (adminLine == null || adminLine.isBlank()) {
            adminLine = "PENDING";
        }
        return new AdminDonationDtos.DonationDetailItem(
                rs.getObject("item_id", UUID.class),
                rs.getString("kind_code"),
                rs.getString("item_name"),
                pledgedQty,
                rs.getString("unit"),
                requiredQty,
                registeredQty,
                receivedQty,
                missingQty,
                progressPercent,
                adminLine,
                rs.getObject("donor_ship_confirmed_at", OffsetDateTime.class)
        );
    }

    private String safeQ(String q) {
        return q == null ? "" : q.trim();
    }

    private String safeDate(String d) {
        return d == null ? "" : d.trim();
    }

    private String statusWhereClause(String col, String tab) {
        String safeTab = tab == null ? "pending" : tab.trim().toLowerCase();
        return switch (safeTab) {
            case "all" -> "1=1";
            case "shipping" -> col + " in ('SCHEDULED', 'RECEIVED_PENDING_CONFIRM')";
            case "done" -> col + " in ('CONFIRMED')";
            case "rejected" -> col + " in ('REJECTED', 'CANCELLED')";
            default -> col + " in ('PLEDGED', 'NEED_MORE_INFO', 'PAID_PENDING_CONFIRM')";
        };
    }

    private String kindWhereClause(String col, String kind) {
        String safeKind = kind == null ? "all" : kind.trim().toUpperCase();
        // Process list: CASH donations are shown in the cash table, not in the process table.
        if ("ALL".equals(safeKind) || safeKind.isBlank()) return col + " <> 'CASH'";
        if (!List.of("ITEM", "SERVICE", "ASSET", "CASH", "HUMAN").contains(safeKind)) return "1=1";
        return col + " = '" + safeKind + "'";
    }

    private Row mapProcessRow(ResultSet rs) throws SQLException {
        BigDecimal qty = rs.getBigDecimal("pledged_qty");
        return new Row(
                rs.getObject("donation_id", UUID.class),
                rs.getString("donation_code"),
                rs.getString("donor_name"),
                rs.getObject("campaign_id", UUID.class),
                rs.getString("campaign_name"),
                rs.getString("status_code"),
                rs.getString("created_at"),
                rs.getString("note"),
                rs.getObject("item_id", UUID.class),
                rs.getString("kind_code"),
                rs.getString("item_name"),
                qty == null ? 0d : qty.doubleValue(),
                rs.getString("unit")
        );
    }

    private record Row(
            UUID donationId,
            String donationCode,
            String donorName,
            UUID campaignId,
            String campaignName,
            String statusCode,
            String createdAt,
            String note,
            UUID itemId,
            String kindCode,
            String itemName,
            Double pledgedQty,
            String unit
    ) {}

    public Optional<AdminDonationDtos.DonationItemApprovalMailContext> findItemApprovalMailContext(
            UUID donationId,
            UUID itemId
    ) {
        List<AdminDonationDtos.DonationItemApprovalMailContext> rows = jdbcTemplate.query("""
                select
                  dg.id as donation_id,
                  di.id as item_id,
                  dg.chien_dich_id as campaign_id,
                  coalesce(u.email::text, '') as donor_email,
                  coalesce(
                    case when dg.is_anonymous then 'Người ủng hộ' end,
                    u.full_name,
                    dg.donor_display_name,
                    'Người ủng hộ'
                  ) as donor_name,
                  coalesce(cd.name, 'Chiến dịch') as campaign_name,
                  coalesce(vp.name, nc.ten_tu_do, di.ten_tu_do, 'Hạng mục') as item_name,
                  cast(di.kind as text) as kind_code,
                  coalesce(dg.is_anonymous, false) as is_anonymous
                from dong_gop_item di
                join dong_gop dg on dg.id = di.dong_gop_id
                left join users u on u.id = dg.user_id
                left join chien_dich cd on cd.id = dg.chien_dich_id
                left join nhu_cau nc on nc.id = di.nhu_cau_id
                left join vat_pham vp on vp.id = nc.vat_pham_id
                where di.id = ?
                  and dg.id = ?
                """, (rs, rowNum) -> new AdminDonationDtos.DonationItemApprovalMailContext(
                rs.getObject("donation_id", UUID.class),
                rs.getObject("item_id", UUID.class),
                rs.getObject("campaign_id", UUID.class),
                rs.getString("donor_email"),
                rs.getString("donor_name"),
                rs.getString("campaign_name"),
                rs.getString("item_name"),
                rs.getString("kind_code"),
                rs.getBoolean("is_anonymous")
        ), itemId, donationId);
        return rows.isEmpty() ? Optional.empty() : Optional.of(rows.get(0));
    }

    private static class TicketBuilder {
        UUID donationId;
        String donationCode;
        String donorName;
        UUID campaignId;
        String campaignName;
        String statusCode;
        String createdAt;
        String note;
        List<AdminDonationDtos.ProcessTicketItem> items = new ArrayList<>();
        List<String> supportKinds = new ArrayList<>();

        TicketBuilder(Row row) {
            donationId = row.donationId();
            donationCode = row.donationCode();
            donorName = row.donorName();
            campaignId = row.campaignId();
            campaignName = row.campaignName();
            statusCode = row.statusCode();
            createdAt = row.createdAt();
            note = row.note();
        }

        AdminDonationDtos.ProcessTicket build() {
            String kinds = supportKinds.stream().distinct().toList().stream().reduce((a, b) -> a + ", " + b).orElse("");
            return new AdminDonationDtos.ProcessTicket(
                    donationId,
                    donationCode,
                    donorName,
                    campaignId,
                    campaignName,
                    kinds,
                    items.size(),
                    statusCode,
                    createdAt,
                    note,
                    items
            );
        }
    }
}
