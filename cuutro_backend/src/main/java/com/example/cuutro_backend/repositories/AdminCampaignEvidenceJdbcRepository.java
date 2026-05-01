package com.example.cuutro_backend.repositories;

import java.sql.Timestamp;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import com.example.cuutro_backend.dtos.admin.campaigns.AdminCampaignEvidenceDtos;
import com.fasterxml.jackson.databind.ObjectMapper;

import lombok.RequiredArgsConstructor;

@Repository
@RequiredArgsConstructor
public class AdminCampaignEvidenceJdbcRepository {
    private final JdbcTemplate jdbcTemplate;
    private final ObjectMapper objectMapper;

    public List<AdminCampaignEvidenceDtos.EvidenceRow> listEvidence(UUID campaignId) {
        return jdbcTemplate.query("""
                select
                  a.id,
                  a.file_url,
                  a.mime_type,
                  coalesce(a.original_name, '') as original_name,
                  a.is_public,
                  a.created_at,
                  a.meta_json
                from entity_attachment ea
                join attachment a on a.id = ea.attachment_id
                where ea.entity_type = 'chien_dich'
                  and ea.entity_id = ?
                  and a.attachment_type = 'CAMPAIGN_EVIDENCE'
                order by a.created_at desc
                """, (rs, __) -> {
            Map<?, ?> meta = null;
            try {
                String raw = rs.getString("meta_json");
                if (raw != null && !raw.isBlank()) meta = objectMapper.readValue(raw, Map.class);
            } catch (Exception ignored) {
            }
            String category = meta == null ? "" : String.valueOf(meta.containsKey("category") ? meta.get("category") : "");
            String note = meta == null ? "" : String.valueOf(meta.containsKey("note") ? meta.get("note") : "");
            boolean inPdf = meta != null && Boolean.TRUE.equals(meta.get("inReportPdf"));
            boolean featured = meta != null && Boolean.TRUE.equals(meta.get("featured"));
            Timestamp ts = rs.getTimestamp("created_at");
            OffsetDateTime at = ts == null ? null : ts.toInstant().atOffset(OffsetDateTime.now().getOffset());
            return new AdminCampaignEvidenceDtos.EvidenceRow(
                    rs.getObject("id", UUID.class),
                    rs.getString("file_url"),
                    rs.getString("mime_type"),
                    rs.getString("original_name"),
                    rs.getBoolean("is_public"),
                    at,
                    category,
                    note,
                    inPdf,
                    featured
            );
        }, campaignId);
    }

    public void insertEvidenceAttachment(UUID attachmentId, UUID uploaderId, String fileUrl, String mimeType, long size, String originalName, String ext, String storageKey, boolean isPublic, String metaJson) {
        jdbcTemplate.update("""
                insert into attachment(
                  id, uploader_user_id, file_url, mime_type, file_size, checksum,
                  is_public, created_at, original_name, file_ext, storage_key, attachment_type, meta_json
                ) values (?, ?, ?, ?, ?, ?, ?, now(), ?, ?, ?, 'CAMPAIGN_EVIDENCE', ?::jsonb)
                """,
                attachmentId,
                uploaderId,
                fileUrl,
                mimeType,
                size,
                "na",
                isPublic,
                originalName,
                ext,
                storageKey,
                metaJson
        );
    }

    public void linkEvidenceToCampaign(UUID campaignId, UUID attachmentId) {
        jdbcTemplate.update(
                "insert into entity_attachment(entity_type, entity_id, attachment_id, created_at) values ('chien_dich', ?, ?, now())",
                campaignId,
                attachmentId
        );
    }

    public int patchEvidence(UUID attachmentId, Boolean isPublic, String metaJson) {
        return jdbcTemplate.update("""
                update attachment
                set is_public = coalesce(?, is_public),
                    meta_json = coalesce(?::jsonb, meta_json)
                where id = ?
                  and attachment_type = 'CAMPAIGN_EVIDENCE'
                """, isPublic, metaJson, attachmentId);
    }

    public int clearFeaturedForCampaign(UUID campaignId) {
        return jdbcTemplate.update("""
                update attachment a
                set meta_json = jsonb_set(coalesce(a.meta_json, '{}'::jsonb), '{featured}', 'false'::jsonb, true)
                from entity_attachment ea
                where ea.attachment_id = a.id
                  and ea.entity_type = 'chien_dich'
                  and ea.entity_id = ?
                  and a.attachment_type = 'CAMPAIGN_EVIDENCE'
                """, campaignId);
    }

    public int deleteEvidence(UUID campaignId, UUID attachmentId) {
        // entity_attachment cascades attachment delete; but keep safe by scoping through link
        return jdbcTemplate.update("""
                delete from attachment a
                using entity_attachment ea
                where ea.attachment_id = a.id
                  and ea.entity_type = 'chien_dich'
                  and ea.entity_id = ?
                  and a.id = ?
                  and a.attachment_type = 'CAMPAIGN_EVIDENCE'
                """, campaignId, attachmentId);
    }
}

