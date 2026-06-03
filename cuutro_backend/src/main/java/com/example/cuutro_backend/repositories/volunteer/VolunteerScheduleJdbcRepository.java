package com.example.cuutro_backend.repositories.volunteer;

import java.sql.Timestamp;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import com.example.cuutro_backend.dtos.volunteer.schedule.VolunteerScheduleDtos.ScheduleEventJdbcRow;

import lombok.RequiredArgsConstructor;

@Repository
@RequiredArgsConstructor
public class VolunteerScheduleJdbcRepository {
    private final JdbcTemplate jdbcTemplate;

    public List<ScheduleEventJdbcRow> findEvents(UUID userId) {
        return jdbcTemplate.query("""
                select * from (
                  (
                    select distinct on (cd.id)
                      'CAMPAIGN_' || cd.id::text as id,
                      'CAMPAIGN' as task_type,
                      case
                        when exists (
                          select 1 from chien_dich_user_role r2
                          where r2.chien_dich_id = cd.id
                            and r2.user_id = ?
                            and r2.role_code in (
                              'team_lead',
                              'logistics_coordinator',
                              'dispatcher',
                              'communications_officer'
                            )
                        ) then 'CAMPAIGN_MANAGE'
                        else 'CAMPAIGN'
                      end as ui_type,
                      'CHIEN_DICH' as ref_type,
                      cd.id as ref_uuid,
                      null::uuid as yeu_cau_id,
                      cd.id as campaign_id,
                      coalesce(cd.name, 'Chiến dịch') as title,
                      cd.name as campaign_name,
                      coalesce(dct.address_text, '') as location_text,
                      coalesce(cd.opened_at, cd.fundraising_start_at, cd.created_at) as start_at,
                      coalesce(cd.fundraising_end_at, cd.opened_at + interval '90 days', cd.updated_at + interval '30 days') as end_at,
                      cd.status::text as db_status,
                      case when cd.is_sos then 'CRITICAL' else 'HIGH' end as priority,
                      coalesce(
                        (
                          select trim(both ' · ' from concat_ws(' · ',
                            nullif(trim(u_tl.full_name), ''),
                            nullif(trim(u_tl.phone::text), '')
                          ))
                          from chien_dich_user_role r_tl
                          join users u_tl on u_tl.id = r_tl.user_id
                          where r_tl.chien_dich_id = cd.id
                            and r_tl.role_code in (
                              'team_lead',
                              'logistics_coordinator',
                              'dispatcher',
                              'communications_officer'
                            )
                          order by case r_tl.role_code
                            when 'team_lead' then 1
                            when 'logistics_coordinator' then 2
                            when 'dispatcher' then 3
                            else 4
                          end
                          limit 1
                        ),
                        (
                          select trim(both ' · ' from concat_ws(' · ',
                            nullif(trim(dtk_pt.contact_name), ''),
                            nullif(trim(dtk_pt.contact_phone::text), ''),
                            nullif(trim(dtk_pt.name), '')
                          ))
                          from diem_tap_ket dtk_pt
                          left join chien_dich_diem_tap_ket cdtk_pt on cdtk_pt.diem_tap_ket_id = dtk_pt.id
                          where cdtk_pt.chien_dich_id = cd.id or dtk_pt.chien_dich_id = cd.id
                          order by
                            case when nullif(trim(dtk_pt.contact_phone::text), '') is not null then 0 else 1 end,
                            dtk_pt.name
                          limit 1
                        ),
                        (
                          select trim(both ' · ' from concat_ws(' · ',
                            nullif(trim(dc.contact_name), ''),
                            nullif(trim(dc.contact_phone::text), '')
                          ))
                          from diem_cuu_tro dc
                          where dc.chien_dich_id = cd.id
                          limit 1
                        ),
                        (
                          select trim(both ' · ' from concat_ws(' · ',
                            nullif(trim(u_ad.full_name), ''),
                            nullif(trim(u_ad.phone::text), '')
                          ))
                          from users u_ad
                          where u_ad.id = coalesce(cd.opened_by_admin, cd.created_by_admin)
                          limit 1
                        ),
                        ''
                      ) as contact,
                      left(coalesce(cd.description, ''), 800) as note,
                      null::double precision as lat,
                      null::double precision as lng,
                      case
                        when exists (
                          select 1 from chien_dich_user_role rx
                          where rx.chien_dich_id = cd.id and rx.user_id = ?
                        ) then 'chien_dich_user_role'
                        else 'diem_tap_ket_phone_match'
                      end as source_hint
                    from chien_dich cd
                    left join lateral (
                      select d.address_text from diem_cuu_tro d where d.chien_dich_id = cd.id limit 1
                    ) dct on true
                    where cd.status::text not in ('DRAFT', 'ARCHIVED')
                      and (
                        exists (
                          select 1 from chien_dich_user_role r0
                          where r0.chien_dich_id = cd.id and r0.user_id = ?
                        )
                        or (
                          cd.status = 'FUNDRAISING_OPEN'
                          and exists (
                            select 1
                            from diem_tap_ket dtk_scope
                            left join chien_dich_diem_tap_ket cdtk_scope on cdtk_scope.diem_tap_ket_id = dtk_scope.id
                            join users me on me.id = ?
                            where regexp_replace(coalesce(dtk_scope.contact_phone, ''), '[^0-9]', '', 'g')
                                  = regexp_replace(coalesce(me.phone, ''), '[^0-9]', '', 'g')
                              and (
                                cdtk_scope.chien_dich_id = cd.id
                                or dtk_scope.chien_dich_id = cd.id
                              )
                          )
                        )
                      )
                    order by cd.id, cd.updated_at desc nulls last
                  )

                  union all

                  select
                    'FIELD_VERIFY_' || tt.id::text,
                    'FIELD_VERIFY',
                    'VERIFY',
                    'TIEN_TRAM',
                    tt.id,
                    yc.id,
                    cd_by_yc.id,
                    yc.title,
                    coalesce(cd_by_yc.name, '—'),
                    coalesce(yc.address_text, ''),
                    tt.created_at,
                    coalesce(tt.verified_at, tt.created_at + interval '7 days'),
                    tt.status,
                    case when yc.is_sos or yc.severity::text in ('CRITICAL', 'HIGH') then 'CRITICAL' else yc.severity::text end,
                    trim(both ' · ' from concat_ws(' · ', nullif(trim(yc.contact_name), ''), nullif(trim(yc.contact_phone::text), ''))),
                    left(coalesce(yc.description, ''), 800),
                    case when yc.lat is null then null else yc.lat::double precision end,
                    case when yc.lng is null then null else yc.lng::double precision end,
                    'yeu_cau + tien_tram'
                  from tien_tram tt
                  join yeu_cau yc on yc.id = tt.yeu_cau_id
                  left join chien_dich cd_by_yc on cd_by_yc.yeu_cau_id = yc.id
                  where tt.assigned_user_id = ?
                    and nullif(btrim(tt.result_json->>'volunteerReportSubmittedAt'), '') is null

                  union all

                  select
                    'RECEIPT_' || tn.id::text,
                    'RECEIPT',
                    'RECEIPT',
                    'TIEP_NHAN',
                    tn.id,
                    null,
                    tn.chien_dich_id,
                    'Tiếp nhận hàng tại điểm tập kết',
                    coalesce(cd.name, ''),
                    coalesce(dtk.address_text, ''),
                    tn.received_at,
                    tn.received_at + interval '4 hours',
                    tn.status,
                    'MEDIUM',
                    trim(both ' · ' from concat_ws(' · ',
                      nullif(trim(dtk.contact_name), ''),
                      nullif(trim(dtk.contact_phone::text), ''),
                      nullif(trim(dtk.name), '')
                    )),
                    left(coalesce(tn.note, ''), 500),
                    case when dtk.lat is null then null else dtk.lat::double precision end,
                    case when dtk.lng is null then null else dtk.lng::double precision end,
                    'dong_gop + tiep_nhan'
                  from tiep_nhan tn
                  join diem_tap_ket dtk on dtk.id = tn.diem_tap_ket_id
                  left join chien_dich cd on cd.id = tn.chien_dich_id
                  where tn.received_by_user_id = ?

                  union all

                  select
                    'FIELD_REPORT_' || bc.id::text,
                    'FIELD_REPORT',
                    'REPORT',
                    'BAO_CAO_HIEN_TRUONG',
                    bc.id,
                    null,
                    hd.chien_dich_id,
                    coalesce(hd.title, 'Báo cáo hiện trường'),
                    coalesce(cd.name, ''),
                    coalesce(bc.content, ''),
                    bc.submitted_at,
                    bc.submitted_at + interval '6 hours',
                    bc.status,
                    'LOW',
                    '',
                    left(coalesce(bc.content, ''), 800),
                    case when bc.lat is null then null else bc.lat::double precision end,
                    case when bc.lng is null then null else bc.lng::double precision end,
                    'hoat_dong + bao_cao_hien_truong'
                  from bao_cao_hien_truong bc
                  join hoat_dong hd on hd.id = bc.hoat_dong_id
                  left join chien_dich cd on cd.id = hd.chien_dich_id
                  where bc.submitted_by = ?

                  union all

                  select
                    'RETURN_HANDOVER_' || ph.id::text,
                    'RETURN_HANDOVER',
                    'DELIVERY',
                    'PHIEU_HOAN_TRA',
                    ph.id,
                    null,
                    ycht.chien_dich_id,
                    'Xử lý hoàn trả tài sản',
                    coalesce(cd.name, ''),
                    coalesce(nullif(trim(ycht.location_note), ''), ''),
                    coalesce(ycht.scheduled_at, ph.returned_at, ycht.requested_at),
                    coalesce(ycht.scheduled_at, ph.returned_at, ycht.requested_at) + interval '4 hours',
                    ph.status,
                    'MEDIUM',
                    '',
                    left(coalesce(ph.note, ''), 500),
                    null::double precision,
                    null::double precision,
                    'yeu_cau_hoan_tra + phieu_hoan_tra'
                  from phieu_hoan_tra ph
                  join yeu_cau_hoan_tra ycht on ycht.id = ph.return_request_id
                  left join chien_dich cd on cd.id = ycht.chien_dich_id
                  where ph.processed_by_user_id = ?
                ) u
                order by coalesce(start_at, now()) asc
                """, (rs, __) -> new ScheduleEventJdbcRow(
                rs.getString("id"),
                rs.getString("task_type"),
                rs.getString("ui_type"),
                rs.getString("ref_type"),
                rs.getObject("ref_uuid", UUID.class),
                rs.getObject("yeu_cau_id", UUID.class),
                rs.getObject("campaign_id", UUID.class),
                rs.getString("title"),
                rs.getString("campaign_name"),
                rs.getString("location_text"),
                toOffset(rs.getTimestamp("start_at")),
                toOffset(rs.getTimestamp("end_at")),
                rs.getString("db_status"),
                rs.getString("priority"),
                rs.getString("contact"),
                rs.getString("note"),
                rs.getString("source_hint"),
                rs.getObject("lat") == null ? null : rs.getDouble("lat"),
                rs.getObject("lng") == null ? null : rs.getDouble("lng")
        ), userId, userId, userId, userId, userId, userId, userId, userId);
    }

    private static OffsetDateTime toOffset(Timestamp ts) {
        return ts == null ? null : ts.toInstant().atOffset(OffsetDateTime.now().getOffset());
    }
}
