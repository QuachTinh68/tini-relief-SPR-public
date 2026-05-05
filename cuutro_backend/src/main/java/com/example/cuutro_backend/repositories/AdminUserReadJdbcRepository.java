package com.example.cuutro_backend.repositories;

import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import com.example.cuutro_backend.dtos.admin.users.AdminUserDtos;
import com.fasterxml.jackson.databind.ObjectMapper;

import lombok.RequiredArgsConstructor;

@Repository
@RequiredArgsConstructor
public class AdminUserReadJdbcRepository {
    private final JdbcTemplate jdbcTemplate;
    private final ObjectMapper objectMapper;

    public AdminUserDtos.StatsResponse queryStats() {
        return jdbcTemplate.queryForObject("""
                select
                  (select count(*) from users) as total_count,
                  (select count(*) from users where status = 'ACTIVE') as active_count,
                  (select count(*) from users where status = 'SUSPENDED') as suspended_count,
                  (select count(*) from volunteer_profile where upper(coalesce(verified_status,'')) = 'PENDING') as pending_count,
                  (select count(*) from volunteer_profile where upper(coalesce(verified_status,'')) = 'NEED_MORE_INFO') as need_more_count
                """, (rs, __) -> {
            long pending = rs.getLong("pending_count");
            long needMore = rs.getLong("need_more_count");
            return new AdminUserDtos.StatsResponse(
                    rs.getLong("total_count"),
                    rs.getLong("active_count"),
                    pending + needMore,
                    rs.getLong("suspended_count"),
                    pending,
                    needMore
            );
        });
    }

    public List<AdminUserDtos.ListItemResponse> queryList(
            String role,
            String status,
            String verify,
            String q,
            int page,
            int size
    ) {
        AdminUserReadSupport.QueryParts parts = AdminUserReadSupport.buildFilterSql(role, status, verify, q);
        AdminUserReadRowMapper mapper = new AdminUserReadRowMapper(objectMapper);
        String sql = """
                select u.id, u.full_name, u.email::text as email, u.phone,
                       coalesce(uar.role::text, 'USER') as role,
                       u.status::text as status,
                       coalesce(vp.verified_status, 'NONE') as verified_status,
                       u.updated_at
                from users u
                left join user_account_role uar on uar.user_id = u.id
                left join volunteer_profile vp on vp.user_id = u.id
                """ + parts.whereSql() + """
                order by u.updated_at desc
                limit ? offset ?
                """;
        List<Object> args = new ArrayList<>(parts.args());
        args.add(size);
        args.add(page * size);
        return jdbcTemplate.query(sql, (rs, __) -> mapper.toListItem(rs), args.toArray());
    }

    public long countList(String role, String status, String verify, String q) {
        AdminUserReadSupport.QueryParts parts = AdminUserReadSupport.buildFilterSql(role, status, verify, q);
        String sql = """
                select count(*)
                from users u
                left join user_account_role uar on uar.user_id = u.id
                left join volunteer_profile vp on vp.user_id = u.id
                """ + parts.whereSql();
        Long total = jdbcTemplate.queryForObject(sql, Long.class, parts.args().toArray());
        return total == null ? 0L : total;
    }

    public AdminUserDtos.DetailResponse findDetail(UUID userId) {
        AdminUserReadRowMapper mapper = new AdminUserReadRowMapper(objectMapper);
        List<AdminUserDtos.DetailResponse> rows = jdbcTemplate.query("""
                select u.id, u.full_name, u.email::text as email, u.phone,
                       coalesce(uar.role::text, 'USER') as role,
                       u.status::text as status, u.dob, u.created_at, u.updated_at,
                       coalesce(nullif(u.address_text, ''), vp.address_text, '') as address_text,
                       coalesce(vp.skills_note, '') as notes,
                       vp.verified_status, vp.available_status,
                       vp.cccd_number, vp.driver_license_no,
                       vp.emergency_name, vp.emergency_phone,
                       vp.skills_note, vp.area_note,
                       vp.skills_codes::text as skills_codes_json,
                       vp.area_codes::text as area_codes_json,
                       vp.updated_at as volunteer_updated_at,
                       (select count(*) from yeu_cau y where y.requester_user_id = u.id) as requests_count,
                       (select count(*) from dong_gop d where d.user_id = u.id) as donations_count,
                       (select count(*) from hoat_dong h where h.created_by = u.id) as missions_count,
                       (select coalesce(sum(gt.amount), 0)
                          from dong_gop d
                          join giao_dich_tien gt on gt.dong_gop_id = d.id
                         where d.user_id = u.id and gt.status = 'VERIFIED') as total_donated
                from users u
                left join user_account_role uar on uar.user_id = u.id
                left join volunteer_profile vp on vp.user_id = u.id
                where u.id = ?
                limit 1
                """, (rs, __) -> mapper.toDetail(rs), userId);
        return rows.isEmpty() ? null : rows.get(0);
    }

    public List<AdminUserDtos.AttachmentItem> findVolunteerFiles(UUID userId) {
        return jdbcTemplate.query("""
                select a.id, coalesce(a.attachment_type, 'FILE') as attachment_type,
                       coalesce(a.original_name, '') as original_name, a.file_url,
                       coalesce(a.mime_type, '') as mime_type, a.created_at
                from entity_attachment ea
                join attachment a on a.id = ea.attachment_id
                where ea.entity_type = 'volunteer_user' and ea.entity_id = ?
                order by a.created_at desc
                """, (rs, __) -> new AdminUserDtos.AttachmentItem(
                rs.getObject("id", UUID.class),
                rs.getString("attachment_type"),
                rs.getString("original_name"),
                rs.getString("file_url"),
                rs.getString("mime_type"),
                rs.getObject("created_at", OffsetDateTime.class)
        ), userId);
    }

    public List<AdminUserDtos.SupportRequestHistoryItem> findSupportRequests(UUID userId, int limit) {
        return jdbcTemplate.query("""
                select id, title, status::text as status, severity::text as severity,
                       coalesce(address_text, '') as address_text, created_at
                from yeu_cau
                where requester_user_id = ?
                order by created_at desc
                limit ?
                """, (rs, __) -> new AdminUserDtos.SupportRequestHistoryItem(
                rs.getObject("id", UUID.class),
                "YC-" + AdminUserReadSupport.compact(rs.getObject("id", UUID.class)).substring(0, 8),
                rs.getString("title"),
                rs.getString("status"),
                rs.getString("severity"),
                rs.getString("address_text"),
                rs.getObject("created_at", OffsetDateTime.class)
        ), userId, Math.max(1, limit));
    }
}
