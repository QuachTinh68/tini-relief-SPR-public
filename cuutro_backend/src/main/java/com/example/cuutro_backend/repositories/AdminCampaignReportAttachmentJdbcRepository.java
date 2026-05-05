package com.example.cuutro_backend.repositories;

import java.util.UUID;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import lombok.RequiredArgsConstructor;

@Repository
@RequiredArgsConstructor
public class AdminCampaignReportAttachmentJdbcRepository {
    private final JdbcTemplate jdbcTemplate;

    public UUID insertPdfAttachment(UUID uploaderUserId, String fileUrl, String mimeType, long fileSize, String originalName, String fileExt, String storageKey) {
        return jdbcTemplate.queryForObject("""
                insert into attachment(
                  uploader_user_id, file_url, mime_type, file_size, is_public, original_name, file_ext, storage_key, attachment_type, meta_json
                )
                values (?, ?, ?, ?, false, ?, ?, ?, 'CAMPAIGN_REPORT_PDF', '{}'::jsonb)
                returning id
                """, (rs, rowNum) -> (UUID) rs.getObject("id"),
                uploaderUserId, fileUrl, mimeType, fileSize, originalName, fileExt, storageKey);
    }
}

