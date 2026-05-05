package com.example.cuutro_backend.repositories;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import com.example.cuutro_backend.dtos.admin.reports.AdminCampaignReportDtos;

import lombok.RequiredArgsConstructor;

@Repository
@RequiredArgsConstructor
public class AdminCampaignReportListJdbcRepository {
    private final JdbcTemplate jdbcTemplate;

    public AdminCampaignReportDtos.ListResponse list(
            String status,
            String visibility,
            String sourceRole,
            String reportType,
            String q,
            int page,
            int size
    ) {
        int safePage = Math.max(0, page);
        int safeSize = Math.min(100, Math.max(1, size));
        int offset = safePage * safeSize;

        Where where = buildWhere(status, visibility, sourceRole, reportType, q);

        Long total = jdbcTemplate.queryForObject(
                "select count(*) from campaign_report r join chien_dich cd on cd.id = r.campaign_id " + where.sql(),
                Long.class,
                where.args().toArray()
        );
        if (total == null) total = 0L;

        List<AdminCampaignReportDtos.ReportListItem> items = jdbcTemplate.query("""
                select
                  r.id,
                  r.campaign_id,
                  cd.name as campaign_name,
                  cd.status as campaign_status,
                  r.title,
                  r.summary,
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
                left join attachment att on att.id = r.pdf_attachment_id
                """ + where.sql() + """
                order by r.created_at desc
                limit ? offset ?
                """, this::mapListItem,
                concat(where.args(), safeSize, offset).toArray());

        return new AdminCampaignReportDtos.ListResponse(
                loadStats(),
                loadTabCounts(),
                items,
                total,
                safePage,
                safeSize
        );
    }

    private AdminCampaignReportDtos.ListStats loadStats() {
        Long totalCount = jdbcTemplate.queryForObject("select count(*) from campaign_report", Long.class);
        Long pendingCount = jdbcTemplate.queryForObject("""
                select count(*)
                from campaign_report
                where status in ('SUBMITTED', 'NEED_MORE_INFO', 'DRAFT')
                """, Long.class);
        Long approvedCount = jdbcTemplate.queryForObject("""
                select count(*)
                from campaign_report
                where status = 'APPROVED'
                """, Long.class);
        Long publishedCount = jdbcTemplate.queryForObject("""
                select count(*)
                from campaign_report
                where status = 'PUBLISHED' and visibility = 'PUBLIC'
                """, Long.class);
        return new AdminCampaignReportDtos.ListStats(
                totalCount == null ? 0L : totalCount,
                pendingCount == null ? 0L : pendingCount,
                approvedCount == null ? 0L : approvedCount,
                publishedCount == null ? 0L : publishedCount
        );
    }

    private AdminCampaignReportDtos.TabCounts loadTabCounts() {
        Long all = jdbcTemplate.queryForObject("select count(*) from campaign_report", Long.class);
        Long pending = jdbcTemplate.queryForObject("""
                select count(*)
                from campaign_report
                where status in ('SUBMITTED', 'NEED_MORE_INFO', 'DRAFT')
                """, Long.class);
        Long approved = jdbcTemplate.queryForObject("""
                select count(*)
                from campaign_report
                where status = 'APPROVED'
                """, Long.class);
        Long published = jdbcTemplate.queryForObject("""
                select count(*)
                from campaign_report
                where status = 'PUBLISHED'
                """, Long.class);
        Long rejected = jdbcTemplate.queryForObject("""
                select count(*)
                from campaign_report
                where status = 'REJECTED'
                """, Long.class);
        return new AdminCampaignReportDtos.TabCounts(
                all == null ? 0L : all,
                pending == null ? 0L : pending,
                approved == null ? 0L : approved,
                published == null ? 0L : published,
                rejected == null ? 0L : rejected
        );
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
                pdf.id() == null ? null : pdf
        );
    }

    private record Where(String sql, List<Object> args) {}

    private Where buildWhere(String status, String visibility, String sourceRole, String reportType, String q) {
        List<String> clauses = new ArrayList<>();
        List<Object> args = new ArrayList<>();

        if (status != null && !status.isBlank()) {
            // Support both enum and text columns by comparing on text.
            clauses.add("r.status::text = ?");
            args.add(status.trim());
        }
        if (visibility != null && !visibility.isBlank()) {
            clauses.add("r.visibility::text = ?");
            args.add(visibility.trim());
        }
        if (sourceRole != null && !sourceRole.isBlank()) {
            clauses.add("r.source_role::text = ?");
            args.add(sourceRole.trim());
        }
        if (reportType != null && !reportType.isBlank()) {
            clauses.add("r.report_type::text = ?");
            args.add(reportType.trim());
        }
        if (q != null && !q.isBlank()) {
            String like = "%" + q.trim().toLowerCase() + "%";
            clauses.add("(lower(r.title) like ? or lower(cd.name) like ?)");
            args.add(like);
            args.add(like);
        }

        String sql = clauses.isEmpty()
                ? ""
                : " where " + String.join(" and ", clauses);

        return new Where(sql, args);
    }

    private static List<Object> concat(List<Object> base, Object... tail) {
        List<Object> out = new ArrayList<>(base.size() + tail.length);
        out.addAll(base);
        for (Object t : tail) out.add(t);
        return out;
    }
}

