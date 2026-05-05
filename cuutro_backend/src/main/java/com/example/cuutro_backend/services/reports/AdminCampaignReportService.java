package com.example.cuutro_backend.services.reports;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.multipart.MultipartFile;

import com.example.cuutro_backend.constants.Roles;
import com.example.cuutro_backend.dtos.admin.reports.AdminCampaignReportDtos;
import com.example.cuutro_backend.repositories.AdminCampaignReportAttachmentJdbcRepository;
import com.example.cuutro_backend.repositories.AdminCampaignReportAuditJdbcRepository;
import com.example.cuutro_backend.repositories.AdminCampaignReportDetailJdbcRepository;
import com.example.cuutro_backend.repositories.AdminCampaignReportListJdbcRepository;
import com.example.cuutro_backend.repositories.AdminCampaignReportPublicJdbcRepository;
import com.example.cuutro_backend.repositories.AdminCampaignReportWriteJdbcRepository;
import com.example.cuutro_backend.services.auth.JwtService;
import com.example.cuutro_backend.services.chiendich.AdminCampaignCloseoutReportService;
import com.example.cuutro_backend.utils.SecurityHeaderUtil;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AdminCampaignReportService {
    private final AdminCampaignReportListJdbcRepository reportListJdbcRepository;
    private final AdminCampaignReportDetailJdbcRepository reportDetailJdbcRepository;
    private final AdminCampaignReportWriteJdbcRepository reportWriteJdbcRepository;
    private final AdminCampaignReportPublicJdbcRepository reportPublicJdbcRepository;
    private final AdminCampaignReportAttachmentJdbcRepository attachmentJdbcRepository;
    private final AdminCampaignReportAuditJdbcRepository auditJdbcRepository;
    private final AdminCampaignReportStorageService storageService;
    private final AdminCampaignCloseoutReportService closeoutReportService;
    private final JwtService jwtService;
    private final ObjectMapper objectMapper;

    public AdminCampaignReportDtos.ListResponse list(
            String authorizationHeader,
            String status,
            String visibility,
            String sourceRole,
            String reportType,
            String q,
            int page,
            int size
    ) {
        requireAdmin(authorizationHeader);
        return reportListJdbcRepository.list(status, visibility, sourceRole, reportType, q, page, size);
    }

    public AdminCampaignReportDtos.ReportDetail detail(String authorizationHeader, UUID reportId) {
        requireAdmin(authorizationHeader);
        var detail = reportDetailJdbcRepository.findDetail(reportId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy báo cáo"));
        var audit = auditJdbcRepository.list(reportId, 200);
        return new AdminCampaignReportDtos.ReportDetail(
                detail.id(),
                detail.campaignId(),
                detail.campaignName(),
                detail.campaignStatus(),
                detail.title(),
                detail.summary(),
                detail.publicTitle(),
                detail.publicSummary(),
                detail.reportType(),
                detail.sourceRole(),
                detail.status(),
                detail.visibility(),
                detail.versionNo(),
                detail.featured(),
                detail.publicSafe(),
                detail.reviewNote(),
                detail.unpublishedReason(),
                detail.createdBy(),
                detail.createdAt(),
                detail.reviewedBy(),
                detail.reviewedAt(),
                detail.publishedBy(),
                detail.publishedAt(),
                detail.pdf(),
                detail.closeoutSnapshotJson(),
                audit
        );
    }

    @Transactional
    public AdminCampaignReportDtos.CreateResponse createFromCloseoutSnapshot(
            String authorizationHeader,
            UUID campaignId,
            AdminCampaignReportDtos.CreateFromCampaignRequest req
    ) {
        JwtService.TokenPrincipal p = requireAdmin(authorizationHeader);
        if (req == null || req.title() == null || req.title().trim().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Vui lòng nhập tiêu đề báo cáo");
        }
        String reportType = (req.reportType() == null || req.reportType().isBlank()) ? "FINAL_REPORT" : req.reportType().trim();

        String snapshotJson = "";
        try {
            var snapshot = closeoutReportService.getReportData(campaignId, authorizationHeader);
            snapshotJson = objectMapper.writeValueAsString(snapshot);
        } catch (JsonProcessingException ex) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Không thể tạo snapshot báo cáo");
        }

        UUID id = reportWriteJdbcRepository.insertReport(
                campaignId,
                req.title().trim(),
                req.summary(),
                reportType,
                "ADMIN",
                p.userId(),
                null,
                "SUBMITTED",
                snapshotJson
        );
        auditJdbcRepository.insert(id, "CAMPAIGN_REPORT_CREATE_FROM_SNAPSHOT", p.userId(), null);
        return new AdminCampaignReportDtos.CreateResponse(id);
    }

    @Transactional
    public void uploadVersion(String authorizationHeader, UUID reportId, MultipartFile file, String note) {
        JwtService.TokenPrincipal p = requireAdmin(authorizationHeader);
        AdminCampaignReportDtos.ReportDetail detail = reportDetailJdbcRepository.findDetail(reportId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy báo cáo"));

        UUID campaignId = detail.campaignId();
        var stored = storageService.storePdf(campaignId, file);
        UUID attachmentId = attachmentJdbcRepository.insertPdfAttachment(
                p.userId(),
                stored.fileUrl(),
                stored.mimeType(),
                stored.fileSize(),
                stored.originalName(),
                stored.fileExt(),
                stored.storageKey()
        );
        reportWriteJdbcRepository.updateAttachment(reportId, attachmentId, p.userId());
        auditJdbcRepository.insert(reportId, "CAMPAIGN_REPORT_UPLOAD_VERSION", p.userId(), note);
    }

    @Transactional
    public void approve(String authorizationHeader, UUID reportId, AdminCampaignReportDtos.DecisionRequest req) {
        JwtService.TokenPrincipal p = requireAdmin(authorizationHeader);
        var current = reportDetailJdbcRepository.findDetail(reportId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy báo cáo"));
        if (!"SUBMITTED".equalsIgnoreCase(current.status()) && !"DRAFT".equalsIgnoreCase(current.status()) && !"NEED_MORE_INFO".equalsIgnoreCase(current.status())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Trạng thái hiện tại không cho phép duyệt");
        }
        reportWriteJdbcRepository.setStatus(reportId, "APPROVED", p.userId(), OffsetDateTime.now(), req == null ? null : req.note());
        auditJdbcRepository.insert(reportId, "CAMPAIGN_REPORT_APPROVE", p.userId(), req == null ? null : req.note());
    }

    @Transactional
    public void needMoreInfo(String authorizationHeader, UUID reportId, AdminCampaignReportDtos.DecisionRequest req) {
        JwtService.TokenPrincipal p = requireAdmin(authorizationHeader);
        var current = reportDetailJdbcRepository.findDetail(reportId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy báo cáo"));
        if (!"SUBMITTED".equalsIgnoreCase(current.status()) && !"DRAFT".equalsIgnoreCase(current.status())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Trạng thái hiện tại không cho phép yêu cầu bổ sung");
        }
        reportWriteJdbcRepository.setStatus(reportId, "NEED_MORE_INFO", p.userId(), OffsetDateTime.now(), req == null ? null : req.note());
        auditJdbcRepository.insert(reportId, "CAMPAIGN_REPORT_NEED_MORE_INFO", p.userId(), req == null ? null : req.note());
    }

    @Transactional
    public void reject(String authorizationHeader, UUID reportId, AdminCampaignReportDtos.DecisionRequest req) {
        JwtService.TokenPrincipal p = requireAdmin(authorizationHeader);
        var current = reportDetailJdbcRepository.findDetail(reportId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy báo cáo"));
        if ("PUBLISHED".equalsIgnoreCase(current.status())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Không thể từ chối báo cáo đã public");
        }
        reportWriteJdbcRepository.setStatus(reportId, "REJECTED", p.userId(), OffsetDateTime.now(), req == null ? null : req.note());
        auditJdbcRepository.insert(reportId, "CAMPAIGN_REPORT_REJECT", p.userId(), req == null ? null : req.note());
    }

    @Transactional
    public void publish(String authorizationHeader, UUID reportId, AdminCampaignReportDtos.PublishRequest req) {
        JwtService.TokenPrincipal p = requireAdmin(authorizationHeader);
        if (req == null || req.publicTitle() == null || req.publicTitle().trim().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Vui lòng nhập tiêu đề công khai");
        }
        var current = reportDetailJdbcRepository.findDetail(reportId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy báo cáo"));
        if (!"APPROVED".equalsIgnoreCase(current.status())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Chỉ public khi báo cáo ở trạng thái Đã duyệt");
        }
        if (current.pdf() == null || current.pdf().id() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Báo cáo chưa có file PDF");
        }
        boolean campaignClosed = "CLOSED".equalsIgnoreCase(current.campaignStatus())
                || "ARCHIVED".equalsIgnoreCase(current.campaignStatus())
                || "COMPLETED".equalsIgnoreCase(current.campaignStatus());
        if (!campaignClosed) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Chỉ public khi chiến dịch đã kết thúc");
        }
        reportWriteJdbcRepository.publish(reportId, p.userId(), req.publicTitle().trim(), req.publicSummary(), req.featured());
        auditJdbcRepository.insert(reportId, "CAMPAIGN_REPORT_PUBLISH", p.userId(), req.note());
    }

    @Transactional
    public void unpublish(String authorizationHeader, UUID reportId, AdminCampaignReportDtos.UnpublishRequest req) {
        JwtService.TokenPrincipal p = requireAdmin(authorizationHeader);
        String reason = req == null ? null : req.reason();
        if (reason == null || reason.trim().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Vui lòng nhập lý do gỡ công khai");
        }
        var current = reportDetailJdbcRepository.findDetail(reportId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy báo cáo"));
        if (!"PUBLISHED".equalsIgnoreCase(current.status())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Chỉ gỡ public khi báo cáo đang public");
        }
        reportWriteJdbcRepository.unpublish(reportId, p.userId(), reason.trim());
        auditJdbcRepository.insert(reportId, "CAMPAIGN_REPORT_UNPUBLISH", p.userId(), req.note());
    }

    @Transactional
    public void setPublicSafe(String authorizationHeader, UUID reportId, AdminCampaignReportDtos.PublicSafePatchRequest req) {
        JwtService.TokenPrincipal p = requireAdmin(authorizationHeader);
        reportDetailJdbcRepository.findDetail(reportId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy báo cáo"));
        reportWriteJdbcRepository.setPublicSafe(reportId, req != null && req.publicSafe());
        auditJdbcRepository.insert(reportId, "CAMPAIGN_REPORT_SET_PUBLIC_SAFE", p.userId(), null);
    }

    public List<AdminCampaignReportDtos.ReportListItem> listPublic(UUID campaignId) {
        return reportPublicJdbcRepository.listPublicByCampaign(campaignId, 50);
    }

    @Transactional
    public void delete(String authorizationHeader, UUID reportId) {
        JwtService.TokenPrincipal p = requireAdmin(authorizationHeader);
        var current = reportDetailJdbcRepository.findDetail(reportId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy báo cáo"));
        if ("PUBLISHED".equalsIgnoreCase(current.status())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Không thể xóa báo cáo đã public");
        }
        int affected = reportWriteJdbcRepository.deleteById(reportId);
        if (affected <= 0) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy báo cáo");
        }
        auditJdbcRepository.insert(reportId, "CAMPAIGN_REPORT_DELETE", p.userId(), null);
    }

    private JwtService.TokenPrincipal requireAdmin(String authorizationHeader) {
        String token = SecurityHeaderUtil.extractBearerToken(authorizationHeader);
        if (token == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Cần đăng nhập quản trị");
        }
        JwtService.TokenPrincipal p;
        try {
            p = jwtService.validateAccessToken(token);
        } catch (Exception ex) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Phiên đăng nhập không hợp lệ");
        }
        if (p.role() == null || !Roles.ADMIN.equalsIgnoreCase(p.role())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Chỉ quản trị viên được thao tác");
        }
        return p;
    }
}

