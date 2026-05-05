package com.example.cuutro_backend.repositories;

import java.time.OffsetDateTime;
import java.util.Objects;
import java.util.UUID;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import lombok.RequiredArgsConstructor;

@Repository
@RequiredArgsConstructor
public class AdminCampaignReportWriteJdbcRepository {
    private final JdbcTemplate jdbcTemplate;

    public UUID insertReport(
            UUID campaignId,
            String title,
            String summary,
            String reportType,
            String sourceRole,
            UUID createdBy,
            UUID pdfAttachmentId,
            String status,
            String closeoutSnapshotJson
    ) {
        return jdbcTemplate.queryForObject("""
                insert into campaign_report(
                  campaign_id, title, summary, report_type, source_role, created_by, pdf_attachment_id, status, visibility, version_no, closeout_snapshot_json
                )
                values (
                  ?, ?, ?, cast(? as campaign_report_type), cast(? as campaign_report_source_role), ?, ?, cast(? as campaign_report_status), 'INTERNAL', 1,
                  case when ? = '' then null else cast(? as jsonb) end
                )
                returning id
                """, (rs, rowNum) -> (UUID) rs.getObject("id"),
                campaignId, title, summary, reportType, sourceRole, createdBy, pdfAttachmentId, status,
                Objects.toString(closeoutSnapshotJson, ""), Objects.toString(closeoutSnapshotJson, ""));
    }

    public void updateAttachment(UUID reportId, UUID pdfAttachmentId, UUID actorUserId) {
        jdbcTemplate.update("""
                update campaign_report
                set pdf_attachment_id = ?,
                    version_no = coalesce(version_no, 0) + 1,
                    updated_at = now(),
                    created_by = coalesce(created_by, ?)
                where id = ?
                """, pdfAttachmentId, actorUserId, reportId);
    }

    public void setStatus(
            UUID reportId,
            String status,
            UUID actorUserId,
            OffsetDateTime reviewedAt,
            String reviewNote
    ) {
        jdbcTemplate.update("""
                update campaign_report
                set status = cast(? as campaign_report_status),
                    reviewed_by = ?,
                    reviewed_at = coalesce(?, reviewed_at),
                    review_note = coalesce(?, review_note),
                    updated_at = now()
                where id = ?
                """, status, actorUserId, reviewedAt, reviewNote, reportId);
    }

    public void publish(UUID reportId, UUID actorUserId, String publicTitle, String publicSummary, boolean featured) {
        jdbcTemplate.update("""
                update campaign_report
                set status = 'PUBLISHED',
                    visibility = 'PUBLIC',
                    is_featured = ?,
                    public_title = ?,
                    public_summary = ?,
                    published_by = ?,
                    published_at = now(),
                    updated_at = now()
                where id = ?
                """, featured, publicTitle, publicSummary, actorUserId, reportId);
    }

    public void unpublish(UUID reportId, UUID actorUserId, String reason) {
        jdbcTemplate.update("""
                update campaign_report
                set status = 'UNPUBLISHED',
                    visibility = 'INTERNAL',
                    unpublished_by = ?,
                    unpublished_at = now(),
                    unpublished_reason = ?,
                    updated_at = now()
                where id = ?
                """, actorUserId, reason, reportId);
    }

    public void setPublicSafe(UUID reportId, boolean publicSafe) {
        jdbcTemplate.update("""
                update campaign_report
                set is_public_safe = ?,
                    updated_at = now()
                where id = ?
                """, publicSafe, reportId);
    }

    public int deleteById(UUID reportId) {
        return jdbcTemplate.update("""
                delete from campaign_report
                where id = ?
                """, reportId);
    }
}

