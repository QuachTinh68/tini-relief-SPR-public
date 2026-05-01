package com.example.cuutro_backend.dtos.admin.campaigns;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

public class AdminCampaignEvidenceDtos {
    public record EvidenceRow(
            UUID id,
            String fileUrl,
            String mimeType,
            String originalName,
            boolean isPublic,
            OffsetDateTime createdAt,
            String category,
            String note,
            boolean inReportPdf,
            boolean featured
    ) {
    }

    public record EvidenceListResponse(List<EvidenceRow> items) {
    }

    public record EvidencePatchRequest(
            Boolean isPublic,
            String category,
            String note,
            Boolean inReportPdf,
            Boolean featured
    ) {
    }
}

