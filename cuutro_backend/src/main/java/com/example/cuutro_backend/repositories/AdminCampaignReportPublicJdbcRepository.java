package com.example.cuutro_backend.repositories;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import com.example.cuutro_backend.dtos.admin.reports.AdminCampaignReportDtos;

import lombok.RequiredArgsConstructor;

@Repository
@RequiredArgsConstructor
public class AdminCampaignReportPublicJdbcRepository {
    private final JdbcTemplate jdbcTemplate;

    public List<AdminCampaignReportDtos.ReportListItem> listPublicByCampaign(UUID campaignId, int limit) {
        return jdbcTemplate.query("""
                select
                  r.id,
                  r.campaign_id,
                  cd.name as campaign_name,
                  cd.status as campaign_status,
                  coalesce(r.public_title, r.title) as title,
                  coalesce(r.public_summary, r.summary) as summary,
                  r.report_type::text as report_type,
                  r.source_role::text as source_role,
                  u.full_name as created_by,
                  r.created_at,
                  r.status::text as status,
                  r.visibility::text as visibility,
                  r.version_no,
                  r.is_featured,
                  r.is_public_safe,
                  r.reviewed_at,
                  r.published_at,
                  att.id as pdf_id,
                  att.file_url as pdf_url,
                  att.mime_type as pdf_mime,
                  att.file_size as pdf_size,
                  att.original_name as pdf_name
                from campaign_report r
                join chien_dich cd on cd.id = r.campaign_id
                left join users u on u.id = r.created_by
                join attachment att on att.id = r.pdf_attachment_id
                where r.campaign_id = ?
                  and r.status = 'PUBLISHED'
                  and r.visibility = 'PUBLIC'
                order by r.is_featured desc, r.published_at desc nulls last
                limit ?
                """, this::mapListItem, campaignId, limit);
    }

    private AdminCampaignReportDtos.ReportListItem mapListItem(ResultSet rs, int rowNum) throws SQLException {
        AdminCampaignReportDtos.AttachmentMeta pdf = new AdminCampaignReportDtos.AttachmentMeta(
                (UUID) rs.getObject("pdf_id"),
                rs.getString("pdf_url"),
                rs.getString("pdf_mime"),
                rs.getObject("pdf_size", Long.class),
                rs.getString("pdf_name")
        );
        return new AdminCampaignReportDtos.ReportListItem(
                (UUID) rs.getObject("id"),
                (UUID) rs.getObject("campaign_id"),
                rs.getString("campaign_name"),
                rs.getString("campaign_status"),
                rs.getString("title"),
                rs.getString("summary"),
                rs.getString("report_type"),
                rs.getString("source_role"),
                rs.getString("created_by"),
                rs.getObject("created_at", OffsetDateTime.class),
                rs.getString("status"),
                rs.getString("visibility"),
                rs.getObject("version_no", Integer.class),
                rs.getObject("is_featured", Boolean.class),
                rs.getObject("is_public_safe", Boolean.class),
                rs.getObject("reviewed_at", OffsetDateTime.class),
                rs.getObject("published_at", OffsetDateTime.class),
                pdf
        );
    }
}

