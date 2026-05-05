package com.example.cuutro_backend.repositories;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.List;
import java.util.UUID;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import com.example.cuutro_backend.dtos.admin.reports.AdminCampaignReportDtos;

import lombok.RequiredArgsConstructor;

@Repository
@RequiredArgsConstructor
public class AdminCampaignReportAuditJdbcRepository {
    private final JdbcTemplate jdbcTemplate;

    public void insert(UUID reportId, String action, UUID actorUserId, String note) {
        jdbcTemplate.update("""
                insert into audit_log(entity_type, entity_id, action, actor_user_id, before_json, after_json)
                values ('campaign_report', ?, ?, ?, null, null)
                """, reportId, action, actorUserId);
    }

    public List<AdminCampaignReportDtos.AuditRow> list(UUID reportId, int limit) {
        return jdbcTemplate.query("""
                select
                  a.at_time,
                  a.action,
                  u.full_name as actor_name,
                  a.after_json->>'note' as note
                from audit_log a
                left join users u on u.id = a.actor_user_id
                where a.entity_type = 'campaign_report'
                  and a.entity_id = ?
                order by a.at_time desc
                limit ?
                """, this::mapRow, reportId, limit);
    }

    private AdminCampaignReportDtos.AuditRow mapRow(ResultSet rs, int rowNum) throws SQLException {
        return new AdminCampaignReportDtos.AuditRow(
                rs.getObject("at_time", java.time.OffsetDateTime.class),
                rs.getString("action"),
                rs.getString("actor_name"),
                rs.getString("note")
        );
    }
}

