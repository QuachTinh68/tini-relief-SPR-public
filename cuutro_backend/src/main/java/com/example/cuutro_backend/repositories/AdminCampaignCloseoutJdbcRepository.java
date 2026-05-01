package com.example.cuutro_backend.repositories;

import java.time.OffsetDateTime;
import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import com.example.cuutro_backend.dtos.admin.campaigns.AdminCampaignCloseoutDtos;

import lombok.RequiredArgsConstructor;

@Repository
@RequiredArgsConstructor
public class AdminCampaignCloseoutJdbcRepository {
    private final JdbcTemplate jdbcTemplate;

    public Optional<AdminCampaignCloseoutDtos.CloseoutHeader> findHeader(UUID campaignId) {
        List<AdminCampaignCloseoutDtos.CloseoutHeader> rows = jdbcTemplate.query("""
                select
                    c.id,
                    coalesce(nullif(c.public_slug, ''), left(c.id::text, 8)) as code,
                    c.name,
                    cast(c.status as text) as status,
                    c.fundraising_start_at,
                    c.fundraising_end_at,
                    c.opened_at,
                    coalesce(y.address_text, '') as area_label,
                    '' as district_label,
                    coalesce((
                      select string_agg(dm.name, ', ' order by cdm.is_primary desc, dm.sort_order, dm.name)
                      from chien_dich_danh_muc cdm
                      join danh_muc dm on dm.id = cdm.danh_muc_id
                      where cdm.chien_dich_id = c.id
                    ), '') as category_label,
                    case when y.id is null then '' else y.id::text end as linked_request_code_raw,
                    coalesce((
                      select sum(coalesce(n.required_amount, n.required_qty * n.estimated_unit_value, 0))
                      from nhu_cau n
                      where n.chien_dich_id = c.id
                    ), 0) as target_amount
                from chien_dich c
                left join yeu_cau y on y.id = c.yeu_cau_id
                where c.id = ?
                """, (rs, __) -> new AdminCampaignCloseoutDtos.CloseoutHeader(
                rs.getObject("id", UUID.class),
                rs.getString("code"),
                rs.getString("name"),
                rs.getString("status"),
                rs.getObject("fundraising_start_at", OffsetDateTime.class),
                rs.getObject("fundraising_end_at", OffsetDateTime.class),
                rs.getObject("opened_at", OffsetDateTime.class),
                rs.getString("area_label"),
                rs.getString("district_label"),
                rs.getString("category_label"),
                shortIdFromUuidString(rs.getString("linked_request_code_raw")),
                rs.getBigDecimal("target_amount")
        ), campaignId);
        return rows.isEmpty() ? Optional.empty() : Optional.of(rows.get(0));
    }

    private static String shortIdFromUuidString(String raw) {
        if (raw == null) return "";
        String s = raw.replace("-", "");
        if (s.length() < 8) return "";
        return s.substring(0, 8);
    }

    public List<AdminCampaignCloseoutDtos.FinanceByDayPoint> listFinanceByDay(UUID campaignId) {
        return jdbcTemplate.query("""
                select
                    to_char(date_trunc('day', g.verified_at), 'DD/MM') as day_label,
                    sum(g.amount) as amount
                from giao_dich_tien g
                join dong_gop dg on dg.id = g.dong_gop_id
                where dg.chien_dich_id = ?
                  and g.verified_at is not null
                group by date_trunc('day', g.verified_at)
                order by date_trunc('day', g.verified_at) asc
                """, (rs, __) -> new AdminCampaignCloseoutDtos.FinanceByDayPoint(
                rs.getString("day_label"),
                rs.getBigDecimal("amount")
        ), campaignId);
    }

    public List<AdminCampaignCloseoutDtos.NeedsKindSummary> listNeedsByKind(UUID campaignId) {
        return jdbcTemplate.query("""
                with req as (
                    select
                        cast(n.kind as text) as kind,
                        sum(coalesce(n.required_amount, 0)) as required_amount,
                        sum(coalesce(n.required_qty, 0)) as required_qty
                    from nhu_cau n
                    where n.chien_dich_id = ?
                    group by cast(n.kind as text)
                ),
                cash_received as (
                    select sum(g.amount) as received_amount
                    from giao_dich_tien g
                    join dong_gop dg on dg.id = g.dong_gop_id
                    where dg.chien_dich_id = ?
                      and g.verified_at is not null
                ),
                item_received as (
                    select
                        cast(tni.kind as text) as kind,
                        sum(coalesce(tni.received_qty, 0)) as received_qty
                    from tiep_nhan_item tni
                    join tiep_nhan tn on tn.id = tni.tiep_nhan_id
                    where tn.chien_dich_id = ?
                    group by cast(tni.kind as text)
                )
                select
                    req.kind,
                    req.required_amount,
                    case when req.kind = 'CASH' then coalesce((select received_amount from cash_received), 0) else 0 end as received_amount,
                    req.required_qty,
                    coalesce((select ir.received_qty from item_received ir where ir.kind = req.kind), 0) as received_qty
                from req
                order by case req.kind when 'CASH' then 0 when 'ITEM' then 1 when 'ASSET' then 2 else 9 end, req.kind
                """, (rs, __) -> new AdminCampaignCloseoutDtos.NeedsKindSummary(
                rs.getString("kind"),
                rs.getBigDecimal("required_amount"),
                rs.getBigDecimal("received_amount"),
                rs.getBigDecimal("required_qty"),
                rs.getBigDecimal("received_qty")
        ), campaignId, campaignId, campaignId);
    }

    public AdminCampaignCloseoutDtos.CloseoutKpis loadKpis(UUID campaignId) {
        return jdbcTemplate.query("""
                with cash as (
                    select
                      coalesce(sum(g.amount), 0) as verified_cash
                    from giao_dich_tien g
                    join dong_gop dg on dg.id = g.dong_gop_id
                    where dg.chien_dich_id = ?
                      and g.verified_at is not null
                ),
                contrib as (
                    select
                      count(*) as contribution_count,
                      count(distinct coalesce(dg.user_id::text, dg.donor_display_name, 'guest')) as donor_count
                    from dong_gop dg
                    where dg.chien_dich_id = ?
                      and cast(dg.status as text) not in ('REJECTED', 'CANCELLED')
                ),
                ops as (
                  select
                    (select count(*) from chien_dich_user_role where chien_dich_id = ?) as volunteer_count,
                    (select count(*) from chien_dich_diem_tap_ket where chien_dich_id = ?) as staging_points,
                    (select count(*) from entity_attachment ea join attachment a on a.id = ea.attachment_id
                      where ea.entity_type='chien_dich' and ea.entity_id=? and a.attachment_type='CAMPAIGN_EVIDENCE') as evidence_total
                )
                select
                  cash.verified_cash,
                  contrib.donor_count,
                  contrib.contribution_count,
                  ops.volunteer_count,
                  ops.staging_points,
                  ops.evidence_total
                from cash, contrib, ops
                """, (rs) -> {
            if (!rs.next()) {
                return new AdminCampaignCloseoutDtos.CloseoutKpis(BigDecimal.ZERO, 0, 0, 0, 0, 0);
            }
            return new AdminCampaignCloseoutDtos.CloseoutKpis(
                    rs.getBigDecimal("verified_cash"),
                    rs.getInt("donor_count"),
                    rs.getInt("contribution_count"),
                    rs.getInt("volunteer_count"),
                    rs.getInt("staging_points"),
                    rs.getInt("evidence_total")
            );
        }, campaignId, campaignId, campaignId, campaignId, campaignId);
    }
}

