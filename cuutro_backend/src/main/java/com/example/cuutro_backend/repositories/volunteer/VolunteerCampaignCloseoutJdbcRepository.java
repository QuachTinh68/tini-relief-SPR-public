package com.example.cuutro_backend.repositories.volunteer;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import com.example.cuutro_backend.dtos.volunteer.VolunteerCloseoutCampaignDtos;

import lombok.RequiredArgsConstructor;

/**
 * Volunteer có quyền báo cáo / bằng chứng chiến dịch đã đóng khi trùng quy tắc
 * «đảm nhiệm tại điểm tập kết» như {@link VolunteerAssignedCampaignJdbcRepository#findAssignedCampaigns}.
 */
@Repository
@RequiredArgsConstructor
public class VolunteerCampaignCloseoutJdbcRepository {

    private final JdbcTemplate jdbcTemplate;

    /** Cùng EXISTS như chiến dịch đang giao, nhưng chỉ CLOSED / ARCHIVED và ghim đúng campaignId. */
    public boolean hasStagingPointVolunteerCloseoutAccess(UUID userId, UUID campaignId) {
        Integer n = jdbcTemplate.queryForObject("""
                        select count(*)::int
                        from chien_dich cd
                        join users me on me.id = ?
                        where cd.id = ?
                          and upper(cast(cd.status as text)) in ('CLOSED', 'ARCHIVED')
                          and exists (
                            select 1
                            from diem_tap_ket dtk_scope
                            left join chien_dich_diem_tap_ket cdtk_scope on cdtk_scope.diem_tap_ket_id = dtk_scope.id
                            where regexp_replace(coalesce(dtk_scope.contact_phone, ''), '[^0-9]', '', 'g')
                                  = regexp_replace(coalesce(me.phone, ''), '[^0-9]', '', 'g')
                              and (
                                cdtk_scope.chien_dich_id = cd.id
                                or dtk_scope.chien_dich_id = cd.id
                              )
                          )
                        """,
                Integer.class,
                userId,
                campaignId);
        return n != null && n > 0;
    }

    /**
     * Chiến dịch đã đóng mà volunteer có quyền báo cáo nhưng chưa có bằng chứng nào được đánh dấu gồm trong PDF.
     */
    public int countVolunteerCloseoutNeedingReport(UUID userId) {
        Integer n = jdbcTemplate.queryForObject("""
                        select count(*)::int
                        from chien_dich cd
                        join users me on me.id = ?
                        where upper(cast(cd.status as text)) in ('CLOSED', 'ARCHIVED')
                          and not exists (
                            select 1
                            from entity_attachment ea
                            join attachment a on a.id = ea.attachment_id
                            where ea.entity_type = 'chien_dich'
                              and ea.entity_id = cd.id
                              and a.attachment_type = 'CAMPAIGN_EVIDENCE'
                              and coalesce((a.meta_json->>'inReportPdf')::boolean, false) = true
                          )
                          and exists (
                            select 1
                            from diem_tap_ket dtk_scope
                            left join chien_dich_diem_tap_ket cdtk_scope on cdtk_scope.diem_tap_ket_id = dtk_scope.id
                            where regexp_replace(coalesce(dtk_scope.contact_phone, ''), '[^0-9]', '', 'g')
                                  = regexp_replace(coalesce(me.phone, ''), '[^0-9]', '', 'g')
                              and (
                                cdtk_scope.chien_dich_id = cd.id
                                or dtk_scope.chien_dich_id = cd.id
                              )
                          )
                        """,
                Integer.class,
                userId);
        return n == null ? 0 : n;
    }

    public List<VolunteerCloseoutCampaignDtos.CloseoutListItem> listVolunteerCloseoutCampaigns(UUID userId) {
        return jdbcTemplate.query("""
                        select
                          cd.id as campaign_id,
                          coalesce(cd.public_slug, '') as code,
                          coalesce(cd.name, 'Chiến dịch') as name,
                          cd.fundraising_start_at,
                          cd.fundraising_end_at,
                          cast(cd.status as text) as status,
                          coalesce(y.normalized_address, y.address_text, 'Chưa cập nhật địa điểm') as location,
                          coalesce(dm_primary.name, 'Chưa phân loại') as category_name,
                          coalesce(nullif((
                            select sum(coalesce(n.required_amount, n.required_qty * n.estimated_unit_value, 0))
                            from nhu_cau n
                            where n.chien_dich_id = cd.id
                          ), 0), (
                            select sum(coalesce(yc.amount, 0))
                            from yeu_cau_nhu_cau yc
                            where yc.yeu_cau_id = cd.yeu_cau_id
                              and yc.amount is not null
                          ), 0) as requested_amount,
                          coalesce((
                            select sum(t.amount)
                            from giao_dich_tien t
                            join dong_gop d on d.id = t.dong_gop_id
                            where d.chien_dich_id = cd.id
                              and t.status = 'VERIFIED'
                          ), 0) as received_amount,
                          coalesce((
                            select count(distinct d.id)
                            from dong_gop d
                            where d.chien_dich_id = cd.id
                              and cast(d.status as text) not in ('REJECTED', 'CANCELLED')
                          ), 0)::bigint as donor_count,
                          coalesce(cover_cd.file_url, cover_yc.file_url) as image_url,
                          exists (
                            select 1
                            from entity_attachment ea
                            join attachment a on a.id = ea.attachment_id
                            where ea.entity_type = 'chien_dich'
                              and ea.entity_id = cd.id
                              and a.attachment_type = 'CAMPAIGN_EVIDENCE'
                              and coalesce((a.meta_json->>'inReportPdf')::boolean, false) = true
                          ) as report_ready
                        from chien_dich cd
                        left join yeu_cau y on y.id = cd.yeu_cau_id
                        left join lateral (
                          select dm.name
                          from chien_dich_danh_muc cdm
                          join danh_muc dm on dm.id = cdm.danh_muc_id
                          where cdm.chien_dich_id = cd.id
                          order by cdm.is_primary desc, cdm.created_at asc
                          limit 1
                        ) dm_primary on true
                        left join lateral (
                          select a.file_url
                          from entity_attachment ea
                          join attachment a on a.id = ea.attachment_id
                          where ea.entity_type = 'chien_dich'
                            and ea.entity_id = cd.id
                            and coalesce(a.mime_type, '') ilike 'image/%'
                          order by ea.created_at desc
                          limit 1
                        ) cover_cd on true
                        left join lateral (
                          select a.file_url
                          from entity_attachment ea
                          join attachment a on a.id = ea.attachment_id
                          where ea.entity_type = 'yeu_cau'
                            and ea.entity_id = cd.yeu_cau_id
                            and coalesce(a.mime_type, '') ilike 'image/%'
                          order by ea.created_at desc
                          limit 1
                        ) cover_yc on true
                        join users me on me.id = ?
                        where upper(cast(cd.status as text)) in ('CLOSED', 'ARCHIVED')
                          and exists (
                            select 1
                            from diem_tap_ket dtk_scope
                            left join chien_dich_diem_tap_ket cdtk_scope on cdtk_scope.diem_tap_ket_id = dtk_scope.id
                            where regexp_replace(coalesce(dtk_scope.contact_phone, ''), '[^0-9]', '', 'g')
                                  = regexp_replace(coalesce(me.phone, ''), '[^0-9]', '', 'g')
                              and (
                                cdtk_scope.chien_dich_id = cd.id
                                or dtk_scope.chien_dich_id = cd.id
                              )
                          )
                        order by cd.updated_at desc nulls last, cd.created_at desc
                        """,
                (rs, __) -> new VolunteerCloseoutCampaignDtos.CloseoutListItem(
                        rs.getObject("campaign_id", UUID.class),
                        rs.getString("code"),
                        rs.getString("name"),
                        rs.getObject("fundraising_start_at", java.time.OffsetDateTime.class),
                        rs.getObject("fundraising_end_at", java.time.OffsetDateTime.class),
                        rs.getString("status"),
                        rs.getString("location"),
                        rs.getString("category_name"),
                        nz(rs.getBigDecimal("requested_amount")),
                        nz(rs.getBigDecimal("received_amount")),
                        rs.getLong("donor_count"),
                        rs.getString("image_url"),
                        rs.getBoolean("report_ready")
                ),
                userId);
    }

    private static BigDecimal nz(BigDecimal v) {
        return v == null ? BigDecimal.ZERO : v;
    }
}
