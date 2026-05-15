package com.example.cuutro_backend.services.volunteer;

import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import com.example.cuutro_backend.dtos.admin.reports.AdminCampaignReportDtos;
import com.example.cuutro_backend.repositories.AdminCampaignReportAttachmentJdbcRepository;
import com.example.cuutro_backend.repositories.AdminCampaignReportAuditJdbcRepository;
import com.example.cuutro_backend.repositories.AdminCampaignReportWriteJdbcRepository;
import com.example.cuutro_backend.services.chiendich.AdminCampaignCloseoutReportService;
import com.example.cuutro_backend.services.reports.AdminCampaignReportStorageService;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class VolunteerCampaignReportSubmissionService {

    private final VolunteerCampaignCloseoutAuthorizationService volunteerCampaignCloseoutAuthorizationService;
    private final AdminCampaignCloseoutReportService closeoutReportService;
    private final AdminCampaignReportWriteJdbcRepository reportWriteJdbcRepository;
    private final AdminCampaignReportAttachmentJdbcRepository attachmentJdbcRepository;
    private final AdminCampaignReportAuditJdbcRepository auditJdbcRepository;
    private final AdminCampaignReportStorageService storageService;
    private final ObjectMapper objectMapper;

    @Transactional
    public AdminCampaignReportDtos.CreateResponse submitVolunteerCloseoutPdf(
            UUID volunteerUserId,
            UUID campaignId,
            String title,
            String summary,
            String reportType,
            MultipartFile file,
            String note
    ) {
        volunteerCampaignCloseoutAuthorizationService.assertVolunteerCanManageCloseout(volunteerUserId, campaignId);
        if (title == null || title.trim().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Vui lòng nhập tiêu đề báo cáo");
        }
        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Vui lòng chọn file PDF");
        }

        String type = (reportType == null || reportType.isBlank()) ? "FINAL_REPORT" : reportType.trim();

        String snapshotJson;
        try {
            var snapshot = closeoutReportService.getReportDataForVolunteerDelegate(campaignId, volunteerUserId);
            snapshotJson = objectMapper.writeValueAsString(snapshot);
        } catch (JsonProcessingException ex) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Không thể tạo snapshot báo cáo");
        }

        UUID reportId = reportWriteJdbcRepository.insertReport(
                campaignId,
                title.trim(),
                summary,
                type,
                "VOLUNTEER",
                volunteerUserId,
                null,
                "SUBMITTED",
                snapshotJson
        );

        var stored = storageService.storePdf(campaignId, file);
        UUID attachmentId = attachmentJdbcRepository.insertPdfAttachment(
                volunteerUserId,
                stored.fileUrl(),
                stored.mimeType(),
                stored.fileSize(),
                stored.originalName(),
                stored.fileExt(),
                stored.storageKey()
        );
        reportWriteJdbcRepository.updateAttachment(reportId, attachmentId, volunteerUserId);
        auditJdbcRepository.insert(reportId, "CAMPAIGN_REPORT_VOLUNTEER_SUBMIT", volunteerUserId, note);

        return new AdminCampaignReportDtos.CreateResponse(reportId);
    }
}

