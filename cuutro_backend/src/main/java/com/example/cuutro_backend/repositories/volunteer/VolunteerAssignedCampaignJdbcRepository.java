package com.example.cuutro_backend.repositories.volunteer;

import java.util.List;
import java.util.UUID;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import com.example.cuutro_backend.dtos.volunteer.VolunteerAssignedCampaignDtos;

import lombok.RequiredArgsConstructor;

@Repository
@RequiredArgsConstructor
public class VolunteerAssignedCampaignJdbcRepository {
    private final JdbcTemplate jdbcTemplate;

    /** Số chiến dịch FUNDRAISING_OPEN mà TNV khớp điểm tập kết (cùng điều kiện {@link #findAssignedCampaigns}). */
    public int countAssignedCampaigns(UUID userId) {
        Integer n = jdbcTemplate.queryForObject("""
                        select count(distinct cd.id)::int
                        from chien_dich cd
                        join users me on me.id = ?
                        where cd.status = 'FUNDRAISING_OPEN'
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

    public List<VolunteerAssignedCampaignDtos.CampaignOption> findAssignedCampaigns(UUID userId) {
        return jdbcTemplate.query("""
                select cd.id as campaign_id,
                       coalesce(cd.public_slug, '') as code,
                       coalesce(cd.name, 'Chiến dịch') as name,
                       coalesce(min(dtk.name), 'Điểm tập kết') as point,
                       cd.fundraising_start_at,
                       cd.fundraising_end_at
                from chien_dich cd
                left join chien_dich_diem_tap_ket cdtk on cdtk.chien_dich_id = cd.id
                left join diem_tap_ket dtk on dtk.id = cdtk.diem_tap_ket_id
                left join users me on me.id = ?
                where cd.status = 'FUNDRAISING_OPEN'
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
                group by cd.id, cd.public_slug, cd.name, cd.fundraising_start_at, cd.fundraising_end_at
                order by cd.updated_at desc nulls last, cd.created_at desc
                """, (rs, __) -> new VolunteerAssignedCampaignDtos.CampaignOption(
                rs.getObject("campaign_id", UUID.class),
                rs.getString("code"),
                rs.getString("name"),
                rs.getString("point"),
                rs.getObject("fundraising_start_at", java.time.OffsetDateTime.class),
                rs.getObject("fundraising_end_at", java.time.OffsetDateTime.class)
        ), userId);
    }

    public int closeAssignedCampaign(UUID userId, UUID campaignId) {
        return jdbcTemplate.update("""
                update chien_dich cd
                set status = cast('CLOSED' as chien_dich_status),
                    fundraising_end_at = coalesce(cd.fundraising_end_at, now()),
                    updated_at = now()
                from users me
                where me.id = ?
                  and cd.id = ?
                  and cd.status = 'FUNDRAISING_OPEN'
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
                """, userId, campaignId);
    }
}

