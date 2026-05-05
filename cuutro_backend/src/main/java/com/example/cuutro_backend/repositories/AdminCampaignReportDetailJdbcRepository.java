package com.example.cuutro_backend.repositories;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import com.example.cuutro_backend.dtos.admin.reports.AdminCampaignReportDtos;

import lombok.RequiredArgsConstructor;

@Repository
@RequiredArgsConstructor
public class AdminCampaignReportDetailJdbcRepository {
    private final JdbcTemplate jdbcTemplate;

    public Optional<AdminCampaignReportDtos.ReportDetail> findDetail(UUID reportId) {
        List<AdminCampaignReportDtos.ReportDetail> rows = jdbcTemplate.query("""
                select
                  r.id,
                  r.campaign_id,
                  cd.name as campaign_name,
                  cd.status as campaign_status,
                  r.title,
                  r.summary,
                  r.public_title,
                  r.public_summary,
                  r.report_type::text as report_type,
                  r.source_role::text as source_role,
                  r.status::text as status,
                  r.visibility::text as visibility,
                  r.version_no,
                  r.is_featured,
                  r.is_public_safe,
                  r.review_note,
                  r.unpublished_reason,
                  cu.full_name as created_by,
                  r.created_at,
                  ru.full_name as reviewed_by,
                  r.reviewed_at,
                  pu.full_name as published_by,
                  r.published_at,
                  att.id as pdf_id,
                  att.file_url as pdf_url,
                  att.mime_type as pdf_mime,
                  att.file_size as pdf_size,
                  att.original_name as pdf_name,
                  coalesce(r.closeout_snapshot_json::text, '') as closeout_snapshot_json
                from campaign_report r
                join chien_dich cd on cd.id = r.campaign_id
                left join users cu on cu.id = r.created_by
                left join users ru on ru.id = r.reviewed_by
                left join users pu on pu.id = r.published_by
                left join attachment att on att.id = r.pdf_attachment_id
                where r.id = ?
                """, (rs, rowNum) -> mapDetail(rs), reportId);
        return rows.isEmpty() ? Optional.empty() : Optional.of(rows.get(0));
    }

    private AdminCampaignReportDtos.ReportDetail mapDetail(ResultSet rs) throws SQLException {
        AdminCampaignReportDtos.AttachmentMeta pdf = new AdminCampaignReportDtos.AttachmentMeta(
                (UUID) rs.getObject("pdf_id"),
                rs.getString("pdf_url"),
                rs.getString("pdf_mime"),
                rs.getObject("pdf_size", Long.class),
                rs.getString("pdf_name")
        );
        return new AdminCampaignReportDtos.ReportDetail(
                (UUID) rs.getObject("id"),
                (UUID) rs.getObject("campaign_id"),
                rs.getString("campaign_name"),
                rs.getString("campaign_status"),
                rs.getString("title"),
                rs.getString("summary"),
                rs.getString("public_title"),
                rs.getString("public_summary"),
                rs.getString("report_type"),
                rs.getString("source_role"),
                rs.getString("status"),
                rs.getString("visibility"),
                rs.getInt("version_no"),
                rs.getBoolean("is_featured"),
                rs.getBoolean("is_public_safe"),
                rs.getString("review_note"),
                rs.getString("unpublished_reason"),
                rs.getString("created_by"),
                rs.getObject("created_at", OffsetDateTime.class),
                rs.getString("reviewed_by"),
                rs.getObject("reviewed_at", OffsetDateTime.class),
                rs.getString("published_by"),
                rs.getObject("published_at", OffsetDateTime.class),
                pdf.id() == null ? null : pdf,
                rs.getString("closeout_snapshot_json"),
                List.of()
        );
    }
}

