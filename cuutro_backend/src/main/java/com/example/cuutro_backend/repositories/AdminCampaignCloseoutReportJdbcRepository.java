package com.example.cuutro_backend.repositories;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import com.example.cuutro_backend.dtos.admin.campaigns.AdminCampaignCloseoutReportDtos;

import lombok.RequiredArgsConstructor;

@Repository
@RequiredArgsConstructor
public class AdminCampaignCloseoutReportJdbcRepository {
    private final JdbcTemplate jdbcTemplate;

    public Optional<AdminCampaignCloseoutReportDtos.ReportHeader> findHeader(UUID campaignId) {
        List<AdminCampaignCloseoutReportDtos.ReportHeader> rows = jdbcTemplate.query("""
                select
                  c.id,
                  coalesce(nullif(c.public_slug, ''), left(c.id::text, 8)) as code,
                  c.name,
                  '' as area_label,
                  coalesce(y.address_text, '') as district_label,
                  coalesce(nullif(trim(c.description), ''), nullif(trim(y.description), ''), '') as description,
                  coalesce((
                    select sum(coalesce(n.required_amount, n.required_qty * n.estimated_unit_value, 0))
                    from nhu_cau n
                    where n.chien_dich_id = c.id
                  ), 0) as target_amount
                from chien_dich c
                left join yeu_cau y on y.id = c.yeu_cau_id
                where c.id = ?
                """, (rs, __) -> new AdminCampaignCloseoutReportDtos.ReportHeader(
                rs.getObject("id", UUID.class),
                rs.getString("code"),
                rs.getString("name"),
                rs.getString("area_label"),
                rs.getString("district_label"),
                rs.getString("description"),
                rs.getBigDecimal("target_amount")
        ), campaignId);
        return rows.isEmpty() ? Optional.empty() : Optional.of(rows.get(0));
    }

    public AdminCampaignCloseoutReportDtos.LedgerStat loadStats(UUID campaignId) {
        return jdbcTemplate.query("""
                with cash as (
                    select
                      coalesce(sum(g.amount), 0) as verified_cash,
                      count(*) as contribution_count,
                      count(*) filter (where dg.is_anonymous) as anonymous_count,
                      count(distinct coalesce(dg.user_id::text, dg.donor_display_name, 'guest')) as donor_count
                    from giao_dich_tien g
                    join dong_gop dg on dg.id = g.dong_gop_id
                    where dg.chien_dich_id = ?
                      and g.verified_at is not null
                )
                select verified_cash, donor_count, contribution_count, anonymous_count
                from cash
                """, (rs) -> {
            if (!rs.next()) {
                return new AdminCampaignCloseoutReportDtos.LedgerStat(BigDecimal.ZERO, 0, 0, 0);
            }
            return new AdminCampaignCloseoutReportDtos.LedgerStat(
                    rs.getBigDecimal("verified_cash"),
                    rs.getInt("donor_count"),
                    rs.getInt("contribution_count"),
                    rs.getInt("anonymous_count")
            );
        }, campaignId);
    }

    public List<AdminCampaignCloseoutReportDtos.DistRow> kindDistribution(UUID campaignId) {
        return jdbcTemplate.query("""
                with cash_rows as (
                    select 'Tiền mặt'::text as kind, count(*) as cnt
                    from giao_dich_tien g
                    join dong_gop dg on dg.id = g.dong_gop_id
                    where dg.chien_dich_id = ?
                      and g.verified_at is not null
                ),
                item_rows as (
                    select
                      case cast(dgi.kind as text)
                        when 'ITEM' then 'Hiện vật'
                        when 'ASSET' then 'Tài sản mượn'
                        else cast(dgi.kind as text)
                      end as kind,
                      count(*) as cnt
                    from dong_gop_item dgi
                    join dong_gop dg on dg.id = dgi.dong_gop_id
                    where dg.chien_dich_id = ?
                    group by case cast(dgi.kind as text)
                      when 'ITEM' then 'Hiện vật'
                      when 'ASSET' then 'Tài sản mượn'
                      else cast(dgi.kind as text)
                    end
                )
                select kind as label, sum(cnt) as count
                from (
                  select * from cash_rows
                  union all
                  select * from item_rows
                ) t
                group by kind
                order by count desc
                """, (rs, __) -> new AdminCampaignCloseoutReportDtos.DistRow(
                rs.getString("label"),
                rs.getInt("count")
        ), campaignId, campaignId);
    }

    public List<AdminCampaignCloseoutReportDtos.DistRow> statusDistribution(UUID campaignId) {
        return jdbcTemplate.query("""
                select cast(g.status as text) as label, count(*) as count
                from giao_dich_tien g
                join dong_gop dg on dg.id = g.dong_gop_id
                where dg.chien_dich_id = ?
                group by cast(g.status as text)
                order by count desc
                """, (rs, __) -> new AdminCampaignCloseoutReportDtos.DistRow(
                rs.getString("label"),
                rs.getInt("count")
        ), campaignId);
    }

    public AdminCampaignCloseoutReportDtos.OpsSummary loadOps(UUID campaignId) {
        return jdbcTemplate.query("""
                with ops as (
                  select
                    (select count(*) from hoat_dong hd where hd.chien_dich_id = ?) as activities_completed,
                    (select count(*) from bao_cao_hien_truong bcht
                      join hoat_dong hd on hd.id = bcht.hoat_dong_id
                      where hd.chien_dich_id = ? and bcht.approved_at is not null) as field_reports_approved,
                    (select count(*) from chien_dich_diem_tap_ket where chien_dich_id = ?) as staging_points,
                    (select count(*) from diem_cuu_tro where chien_dich_id = ?) as relief_points,
                    (select count(*) from audit_log where entity_type = 'chien_dich' and entity_id = ?) as audit_logs,
                    (select count(*) from entity_attachment ea join attachment a on a.id = ea.attachment_id
                      where ea.entity_type='chien_dich' and ea.entity_id=? and a.attachment_type='CAMPAIGN_EVIDENCE') as evidence_total,
                    (select count(*) from entity_attachment ea join attachment a on a.id = ea.attachment_id
                      where ea.entity_type='chien_dich' and ea.entity_id=? and a.attachment_type='CAMPAIGN_EVIDENCE'
                        and coalesce((a.meta_json->>'inReportPdf')::boolean,false)=true) as evidence_in_pdf,
                    (select count(*) from entity_attachment ea join attachment a on a.id = ea.attachment_id
                      where ea.entity_type='chien_dich' and ea.entity_id=? and a.attachment_type='CAMPAIGN_EVIDENCE'
                        and a.is_public=true) as evidence_public,
                    (select exists(select 1 from public_share ps where ps.chien_dich_id=? and ps.revoked_at is null)) as public_pack
                )
                select * from ops
                """, (rs) -> {
            rs.next();
            return new AdminCampaignCloseoutReportDtos.OpsSummary(
                    rs.getInt("activities_completed"),
                    rs.getInt("field_reports_approved"),
                    rs.getInt("staging_points"),
                    rs.getInt("relief_points"),
                    rs.getInt("audit_logs"),
                    rs.getInt("evidence_total"),
                    rs.getInt("evidence_in_pdf"),
                    rs.getInt("evidence_public"),
                    rs.getBoolean("public_pack")
            );
        }, campaignId, campaignId, campaignId, campaignId, campaignId, campaignId, campaignId, campaignId, campaignId);
    }

    public List<AdminCampaignCloseoutReportDtos.CashLedgerRow> listCashLedger(UUID campaignId, int limit) {
        return jdbcTemplate.query("""
                select
                  g.verified_at,
                  dg.is_anonymous,
                  coalesce(u.full_name, dg.donor_display_name, 'Khách') as donor_name,
                  coalesce(dg.message, '') as detail,
                  g.amount
                from giao_dich_tien g
                join dong_gop dg on dg.id = g.dong_gop_id
                left join users u on u.id = dg.user_id
                where dg.chien_dich_id = ?
                  and g.verified_at is not null
                order by g.verified_at asc
                limit ?
                """, (rs, __) -> new AdminCampaignCloseoutReportDtos.CashLedgerRow(
                rs.getObject("verified_at", OffsetDateTime.class),
                rs.getBoolean("is_anonymous"),
                rs.getString("donor_name"),
                rs.getString("detail"),
                rs.getBigDecimal("amount")
        ), campaignId, Math.max(10, limit));
    }

    public List<AdminCampaignCloseoutReportDtos.ItemLedgerRow> listItemLedger(UUID campaignId, int limit) {
        return jdbcTemplate.query("""
                select
                  dg.created_at as pledged_at,
                  dg.is_anonymous,
                  coalesce(u.full_name, dg.donor_display_name, 'Khách') as donor_name,
                  cast(dgi.kind as text) as kind,
                  coalesce(vp.name, dgi.ten_tu_do, '') as detail,
                  coalesce(dgi.pledged_qty, 0) as qty,
                  coalesce(dgi.unit, vp.unit_default, '') as unit
                from dong_gop_item dgi
                join dong_gop dg on dg.id = dgi.dong_gop_id
                left join users u on u.id = dg.user_id
                left join vat_pham vp on vp.id = dgi.vat_pham_id
                where dg.chien_dich_id = ?
                order by dg.created_at asc
                limit ?
                """, (rs, __) -> new AdminCampaignCloseoutReportDtos.ItemLedgerRow(
                rs.getObject("pledged_at", OffsetDateTime.class),
                rs.getBoolean("is_anonymous"),
                rs.getString("donor_name"),
                rs.getString("kind"),
                rs.getString("detail"),
                rs.getBigDecimal("qty"),
                rs.getString("unit")
        ), campaignId, Math.max(10, limit));
    }

    public List<AdminCampaignCloseoutReportDtos.ReportEvidenceRow> listEvidenceInPdf(UUID campaignId, int limit) {
        return jdbcTemplate.query("""
                select
                  a.id,
                  a.file_url,
                  a.mime_type,
                  coalesce(a.original_name, '') as original_name,
                  coalesce(a.meta_json->>'category', 'Bằng chứng') as category,
                  coalesce(a.meta_json->>'note', '') as note,
                  coalesce((a.meta_json->>'inReportPdf')::boolean,false) as in_report_pdf
                from entity_attachment ea
                join attachment a on a.id = ea.attachment_id
                where ea.entity_type = 'chien_dich'
                  and ea.entity_id = ?
                  and a.attachment_type = 'CAMPAIGN_EVIDENCE'
                  and coalesce((a.meta_json->>'inReportPdf')::boolean,false)=true
                order by ea.created_at asc
                limit ?
                """, (rs, __) -> new AdminCampaignCloseoutReportDtos.ReportEvidenceRow(
                rs.getObject("id", UUID.class),
                rs.getString("file_url"),
                rs.getString("mime_type"),
                rs.getString("original_name"),
                rs.getString("category"),
                rs.getString("note"),
                rs.getBoolean("in_report_pdf")
        ), campaignId, Math.max(12, limit));
    }
}

