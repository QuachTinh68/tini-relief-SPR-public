package com.example.cuutro_backend.repositories.volunteer;

import java.util.List;
import java.util.UUID;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import com.example.cuutro_backend.dtos.volunteer.VolunteerMissionMapDtos;

import lombok.RequiredArgsConstructor;

@Repository
@RequiredArgsConstructor
public class VolunteerMissionMapJdbcRepository {

    private final JdbcTemplate jdbcTemplate;

    private static String requestCodeFromId(UUID id) {
        String compact = id.toString().replace("-", "").toUpperCase();
        return "YC-" + compact.substring(0, Math.min(8, compact.length()));
    }

    private static String nvl(String s) {
        return s == null ? "" : s;
    }

    public List<VolunteerMissionMapDtos.CampaignPin> findCampaignPins(UUID userId) {
        return jdbcTemplate.query("""
                        select cd.id as campaign_id,
                               coalesce(cd.name, 'Chiến dịch') as title,
                               cast(cd.status as text) as status,
                               y.lat::float8 as lat,
                               y.lng::float8 as lng,
                               coalesce(y.normalized_address, y.address_text, '') as location,
                               coalesce(cd.public_slug, '') as code,
                               coalesce(cover_cd.file_url, cover_yc.file_url, '') as image_url
                        from chien_dich cd
                        join yeu_cau y on y.id = cd.yeu_cau_id
                        join users me on me.id = ?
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
                        where cd.status = 'FUNDRAISING_OPEN'
                          and y.lat is not null and y.lng is not null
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
                (rs, __) -> new VolunteerMissionMapDtos.CampaignPin(
                        rs.getObject("campaign_id", UUID.class),
                        rs.getString("title"),
                        rs.getString("status"),
                        rs.getDouble("lat"),
                        rs.getDouble("lng"),
                        rs.getString("location"),
                        rs.getString("code"),
                        nvl(rs.getString("image_url"))
                ),
                userId);
    }

    public List<VolunteerMissionMapDtos.RequestPin> findRequestPins(UUID userId) {
        return jdbcTemplate.query("""
                        select y.id as request_id,
                               y.title,
                               cast(y.status as text) as status,
                               nullif(btrim(tt.result_json->>'volunteerReportSubmittedAt'), '') as volunteer_report_submitted_at,
                               cast(y.severity as text) as severity,
                               y.lat::float8 as lat,
                               y.lng::float8 as lng,
                               coalesce(y.address_text, '') as address_text,
                               coalesce(cover_y.file_url, '') as image_url
                        from tien_tram tt
                        join yeu_cau y on y.id = tt.yeu_cau_id
                        left join lateral (
                          select a.file_url
                          from entity_attachment ea
                          join attachment a on a.id = ea.attachment_id
                          where ea.entity_type = 'yeu_cau'
                            and ea.entity_id = y.id
                            and coalesce(a.mime_type, '') ilike 'image/%'
                          order by ea.created_at desc
                          limit 1
                        ) cover_y on true
                        where tt.assigned_user_id = ?
                          and y.lat is not null and y.lng is not null
                        order by tt.created_at desc
                        """,
                (rs, __) -> {
                    UUID rid = rs.getObject("request_id", UUID.class);
                    return new VolunteerMissionMapDtos.RequestPin(
                            rid,
                            requestCodeFromId(rid),
                            rs.getString("title"),
                            rs.getString("status"),
                            nvl(rs.getString("volunteer_report_submitted_at")),
                            rs.getString("severity"),
                            rs.getDouble("lat"),
                            rs.getDouble("lng"),
                            rs.getString("address_text"),
                            nvl(rs.getString("image_url")));
                },
                userId);
    }
}
