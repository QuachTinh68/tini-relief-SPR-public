package com.example.cuutro_backend.repositories;

import java.util.List;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import com.example.cuutro_backend.dtos.publicabout.PublicAboutOverviewResponse;

import lombok.RequiredArgsConstructor;

@Repository
@RequiredArgsConstructor
public class PublicAboutJdbcRepository {
    private final JdbcTemplate jdbcTemplate;

    public int countPrimaryContributionKinds() {
        Integer value = jdbcTemplate.queryForObject("""
                select count(*)
                from (
                  select unnest(enum_range(null::need_kind))::text as kind
                ) kinds
                where kind in ('CASH', 'ITEM', 'ASSET')
                """, Integer.class);
        return value == null ? 0 : value;
    }

    public List<PublicAboutOverviewResponse.ContributionTypePoint> findContributionTypes() {
        return jdbcTemplate.query("""
                with primary_kinds as (
                  select unnest(array['CASH','ITEM','ASSET']::need_kind[]) as kind
                ),
                usage as (
                  select di.kind::text as kind, count(*) as line_count
                  from dong_gop_item di
                  join dong_gop dg on dg.id = di.dong_gop_id
                  where dg.status not in ('REJECTED', 'CANCELLED')
                  group by di.kind
                )
                select pk.kind::text as kind, coalesce(u.line_count, 0) as line_count
                from primary_kinds pk
                left join usage u on u.kind = pk.kind::text
                order by pk.kind::text
                """, (rs, rowNum) -> new PublicAboutOverviewResponse.ContributionTypePoint(
                rs.getString("kind"),
                labelByNeedKind(rs.getString("kind")),
                rs.getLong("line_count")
        ));
    }

    public List<PublicAboutOverviewResponse.CampaignRolePoint> findCampaignRoles() {
        return jdbcTemplate.query("""
                select code, name
                from campaign_role
                order by name
                """, (rs, rowNum) -> new PublicAboutOverviewResponse.CampaignRolePoint(
                rs.getString("code"),
                rs.getString("name")
        ));
    }

    public long countBeneficiaryParticipants() {
        return queryLong("""
                select count(distinct coalesce(cast(requester_user_id as text), contact_phone, id::text))
                from yeu_cau
                where status not in ('REJECTED')
                """);
    }

    public long countDonorParticipants() {
        return queryLong("""
                select count(distinct coalesce(cast(user_id as text), donor_display_name, id::text))
                from dong_gop
                where status not in ('REJECTED', 'CANCELLED')
                """);
    }

    public long countVerifiedVolunteers() {
        return queryLong("""
                select count(*)
                from volunteer_profile vp
                where upper(coalesce(vp.verified_status, '')) = 'VERIFIED'
                """);
    }

    public long countCoordinatorParticipants() {
        return queryLong("""
                select count(distinct uar.user_id)
                from user_account_role uar
                where uar.role = 'ADMIN'
                """);
    }

    public PublicAboutOverviewResponse.PlatformStats findPlatformStats() {
        long totalCampaigns = queryLong("select count(*) from chien_dich");
        long activeCampaigns = queryLong("""
                select count(*)
                from chien_dich
                where status in ('FUNDRAISING_OPEN', 'OPERATING')
                """);
        long totalDonations = queryLong("""
                select count(*)
                from dong_gop
                where status not in ('REJECTED', 'CANCELLED')
                """);
        long totalReliefRequests = queryLong("select count(*) from yeu_cau");
        long verifiedVolunteers = countVerifiedVolunteers();
        return new PublicAboutOverviewResponse.PlatformStats(
                totalCampaigns,
                activeCampaigns,
                totalDonations,
                totalReliefRequests,
                verifiedVolunteers
        );
    }

    public int countWorkflowStepsWithActivity() {
        long requestStep = queryLong("select case when exists(select 1 from yeu_cau) then 1 else 0 end");
        long verifyStep = queryLong("""
                select case when exists(
                  select 1 from tien_tram
                  union all
                  select 1 from bao_cao_hien_truong
                ) then 1 else 0 end
                """);
        long campaignStep = queryLong("select case when exists(select 1 from chien_dich) then 1 else 0 end");
        long coordinationStep = queryLong("""
                select case when exists(
                  select 1 from tiep_nhan
                  union all
                  select 1 from dong_gop
                ) then 1 else 0 end
                """);
        long reportStep = queryLong("""
                select case when exists(
                  select 1 from campaign_report
                  where status in ('PUBLISHED', 'APPROVED', 'SUBMITTED')
                ) then 1 else 0 end
                """);
        return (int) (requestStep + verifyStep + campaignStep + coordinationStep + reportStep);
    }

    private long queryLong(String sql) {
        Long value = jdbcTemplate.queryForObject(sql, Long.class);
        return value == null ? 0L : value;
    }

    private String labelByNeedKind(String kind) {
        return switch (String.valueOf(kind)) {
            case "CASH" -> "Tiền";
            case "ITEM" -> "Hiện vật";
            case "ASSET" -> "Tài sản";
            case "SERVICE" -> "Dịch vụ";
            case "HUMAN" -> "Nhân lực";
            default -> "Khác";
        };
    }
}
