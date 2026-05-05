package com.example.cuutro_backend.repositories.volunteer;

import java.sql.Timestamp;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import com.example.cuutro_backend.dtos.volunteer.dashboard.VolunteerDashboardDtos.AdminReminder;
import com.example.cuutro_backend.dtos.volunteer.dashboard.VolunteerDashboardDtos.SimplePoint;
import com.example.cuutro_backend.dtos.volunteer.dashboard.VolunteerDashboardDtos.NotificationItem;
import com.example.cuutro_backend.dtos.volunteer.dashboard.VolunteerDashboardDtos.VerificationSummary;
import com.example.cuutro_backend.dtos.volunteer.dashboard.VolunteerDashboardDtos.VolunteerProfileSummary;
import com.example.cuutro_backend.dtos.volunteer.dashboard.VolunteerDashboardDtos.VolunteerTaskDto;

import lombok.RequiredArgsConstructor;

@Repository
@RequiredArgsConstructor
public class VolunteerDashboardJdbcRepository {
    private final JdbcTemplate jdbcTemplate;

    public Optional<VolunteerProfileSummary> findProfile(UUID userId) {
        List<VolunteerProfileSummary> rows = jdbcTemplate.query("""
                select u.id, u.full_name, uar.role::text role, vp.verified_status, vp.available_status
                from users u
                join user_account_role uar on uar.user_id = u.id
                left join volunteer_profile vp on vp.user_id = u.id
                where u.id = ?
                """, (rs, __) -> new VolunteerProfileSummary(
                rs.getObject("id", UUID.class),
                rs.getString("full_name"),
                rs.getString("role"),
                rs.getString("verified_status"),
                rs.getString("available_status")
        ), userId);
        return rows.stream().findFirst();
    }

    public List<VolunteerTaskDto> findTasks(UUID userId) {
        return jdbcTemplate.query("""
                select * from (
                  select 'FIELD_VERIFY_'||tt.id::text id, 'FIELD_VERIFY' type, yc.id ref_id, yc.title, tt.status,
                         yc.severity::text priority, 'Yêu cầu cứu trợ' location_name, yc.address_text, yc.lat, yc.lng,
                         tt.created_at + interval '8 hour' due_at, true evidence_required
                  from tien_tram tt join yeu_cau yc on yc.id = tt.yeu_cau_id where tt.assigned_user_id = ?
                  union all
                  select 'RECEIPT_'||tn.id::text, 'RECEIPT', tn.id, 'Tiếp nhận hàng tại điểm tập kết', tn.status, 'MEDIUM',
                         dtk.name, dtk.address_text, dtk.lat, dtk.lng, tn.received_at + interval '6 hour', true
                  from tiep_nhan tn join diem_tap_ket dtk on dtk.id = tn.diem_tap_ket_id where tn.received_by_user_id = ?
                  union all
                  select 'FIELD_REPORT_'||bc.id::text, 'FIELD_REPORT', bc.id, 'Báo cáo hiện trường', bc.status, 'LOW',
                         coalesce(hd.title, 'Hoạt động hiện trường'), null, bc.lat, bc.lng, bc.submitted_at + interval '6 hour', true
                  from bao_cao_hien_truong bc
                  left join hoat_dong hd on hd.id = bc.hoat_dong_id
                  where bc.submitted_by = ?
                  union all
                  select 'RETURN_HANDOVER_'||ph.id::text, 'RETURN_HANDOVER', ph.id, 'Xử lý hoàn trả tài sản', ph.status, 'MEDIUM',
                         null, null, null, null, ph.returned_at + interval '4 hour', true
                  from phieu_hoan_tra ph where ph.processed_by_user_id = ?
                ) t
                order by coalesce(due_at, now()) asc
                """, (rs, __) -> new VolunteerTaskDto(
                rs.getString("id"),
                rs.getString("type"),
                rs.getObject("ref_id", UUID.class),
                rs.getString("title"),
                rs.getString("status"),
                rs.getString("priority"),
                rs.getString("location_name"),
                rs.getString("address_text"),
                rs.getObject("lat") == null ? null : rs.getDouble("lat"),
                rs.getObject("lng") == null ? null : rs.getDouble("lng"),
                toOffsetDateTime(rs.getTimestamp("due_at")),
                rs.getBoolean("evidence_required")
        ), userId, userId, userId, userId);
    }

    public TaskStats countTaskStats(UUID userId, int daysBack) {
        int safeDays = Math.max(0, Math.min(365, daysBack));
        List<TaskStats> rows = jdbcTemplate.query("""
                with base as (
                  select tt.status::text as status
                  from tien_tram tt
                  where tt.assigned_user_id = ?
                    and tt.created_at >= now() - (? * interval '1 day')
                  union all
                  select tn.status::text as status
                  from tiep_nhan tn
                  where tn.received_by_user_id = ?
                    and tn.received_at >= now() - (? * interval '1 day')
                  union all
                  select bc.status::text as status
                  from bao_cao_hien_truong bc
                  where bc.submitted_by = ?
                    and bc.submitted_at >= now() - (? * interval '1 day')
                  union all
                  select ph.status::text as status
                  from phieu_hoan_tra ph
                  where ph.processed_by_user_id = ?
                    and coalesce(ph.returned_at, now()) >= now() - (? * interval '1 day')
                )
                select
                  coalesce(sum(case when upper(status) in ('ADMIN_VERIFIED','APPROVED','CLOSED','COMPLETED','CONFIRMED','VERIFIED') then 1 else 0 end), 0)::int as done_cnt,
                  coalesce(sum(case when upper(status) = 'SUBMITTED' then 1 else 0 end), 0)::int as submitted_cnt,
                  coalesce(count(*), 0)::int as total_cnt
                from base
                """, (rs, __) -> new TaskStats(
                rs.getInt("done_cnt"),
                rs.getInt("submitted_cnt"),
                rs.getInt("total_cnt")
        ), userId, safeDays, userId, safeDays, userId, safeDays, userId, safeDays);
        return rows.isEmpty() ? new TaskStats(0, 0, 0) : rows.get(0);
    }

    public List<SimplePoint> countTaskTypes(UUID userId, int daysBack) {
        int safeDays = Math.max(0, Math.min(365, daysBack));
        return jdbcTemplate.query("""
                with base as (
                  select 'FIELD_VERIFY'::text as type
                  from tien_tram tt
                  where tt.assigned_user_id = ?
                    and tt.created_at >= now() - (? * interval '1 day')
                  union all
                  select 'RECEIPT'::text as type
                  from tiep_nhan tn
                  where tn.received_by_user_id = ?
                    and tn.received_at >= now() - (? * interval '1 day')
                  union all
                  select 'FIELD_REPORT'::text as type
                  from bao_cao_hien_truong bc
                  where bc.submitted_by = ?
                    and bc.submitted_at >= now() - (? * interval '1 day')
                  union all
                  select 'RETURN_HANDOVER'::text as type
                  from phieu_hoan_tra ph
                  where ph.processed_by_user_id = ?
                    and coalesce(ph.returned_at, now()) >= now() - (? * interval '1 day')
                )
                select type, count(*)::int as cnt
                from base
                group by type
                order by cnt desc, type asc
                """, (rs, __) -> new SimplePoint(rs.getString("type"), rs.getInt("cnt")),
                userId, safeDays, userId, safeDays, userId, safeDays, userId, safeDays);
    }

    public List<SimplePoint> countReceiptCampaigns(UUID userId, int daysBack, int limit) {
        int safeDays = Math.max(0, Math.min(365, daysBack));
        int safeLimit = Math.max(1, Math.min(12, limit));
        return jdbcTemplate.query("""
                select
                  coalesce(cd.name, 'Chiến dịch') as label,
                  count(*)::int as cnt
                from tiep_nhan tn
                left join chien_dich cd on cd.id = tn.chien_dich_id
                where tn.received_by_user_id = ?
                  and tn.received_at >= now() - (? * interval '1 day')
                group by cd.name
                order by cnt desc, label asc
                limit ?
                """, (rs, __) -> new SimplePoint(rs.getString("label"), rs.getInt("cnt")),
                userId, safeDays, safeLimit);
    }

    public record TaskStats(int doneCount, int submittedCount, int totalCount) {}

    public List<VerificationSummary> findRecentVerifications(UUID userId) {
        return jdbcTemplate.query("""
                select yc.id, yc.title, yc.severity::text severity, tt.status
                from tien_tram tt
                join yeu_cau yc on yc.id = tt.yeu_cau_id
                where tt.assigned_user_id = ?
                order by tt.created_at desc
                limit 5
                """, (rs, __) -> new VerificationSummary(
                "YC-" + rs.getObject("id", UUID.class).toString().replace("-", "").substring(0, 6).toUpperCase(),
                rs.getString("title"),
                rs.getString("severity"),
                rs.getString("status")
        ), userId);
    }

    public List<AdminReminder> findReminders(UUID userId) {
        return jdbcTemplate.query("""
                select action, entity_type, at_time
                from audit_log
                where actor_user_id = ?
                order by at_time desc
                limit 3
                """, (rs, __) -> new AdminReminder(
                "Nhật ký: " + rs.getString("action"),
                "Nguồn: " + rs.getString("entity_type"),
                toOffsetDateTime(rs.getTimestamp("at_time"))
        ), userId);
    }

    public List<NotificationItem> findNotifications(UUID userId) {
        return jdbcTemplate.query("""
                select r.id,
                       coalesce(n.subject, 'Thông báo chiến dịch') title,
                       coalesce(n.body_text, n.body_html, '') body,
                       r.opened_at,
                       r.created_at
                from campaign_open_notification_recipient r
                left join campaign_open_notification n on n.id = r.notification_id
                where r.user_id = ?
                order by r.created_at desc
                limit 20
                """, (rs, __) -> new NotificationItem(
                rs.getObject("id", UUID.class),
                rs.getString("title"),
                rs.getString("body"),
                rs.getTimestamp("opened_at") == null,
                toOffsetDateTime(rs.getTimestamp("created_at"))
        ), userId);
    }

    public int markNotificationRead(UUID userId, UUID notificationId) {
        return jdbcTemplate.update("""
                update campaign_open_notification_recipient
                set opened_at = coalesce(opened_at, now())
                where id = ? and user_id = ?
                """, notificationId, userId);
    }

    public int markAllNotificationsRead(UUID userId) {
        return jdbcTemplate.update("""
                update campaign_open_notification_recipient
                set opened_at = coalesce(opened_at, now())
                where user_id = ? and opened_at is null
                """, userId);
    }

    private OffsetDateTime toOffsetDateTime(Timestamp ts) {
        return ts == null ? null : ts.toInstant().atOffset(OffsetDateTime.now().getOffset());
    }
}

