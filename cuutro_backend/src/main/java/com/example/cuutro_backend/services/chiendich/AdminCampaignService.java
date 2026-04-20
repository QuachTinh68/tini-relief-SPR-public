package com.example.cuutro_backend.services.chiendich;

import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.sql.Timestamp;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Base64;
import java.util.HexFormat;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.example.cuutro_backend.dtos.admin.campaigns.AdminCampaignDtos;
import com.example.cuutro_backend.dtos.admin.campaigns.AdminCampaignDtos.AdminCampaignDetailResponse;
import com.example.cuutro_backend.dtos.admin.campaigns.AdminCampaignDtos.AdminCampaignPatchRequest;
import com.example.cuutro_backend.dtos.admin.campaigns.AdminCampaignDtos.CampaignOpenNotificationRequest;
import com.example.cuutro_backend.dtos.admin.campaigns.AdminCampaignDtos.CampaignOpenNotificationResponse;
import com.example.cuutro_backend.dtos.admin.campaigns.AdminCampaignDtos.CampaignOpenResponse;
import com.example.cuutro_backend.dtos.admin.campaigns.AdminCampaignDtos.MailRecipient;
import com.example.cuutro_backend.dtos.admin.campaigns.AdminCampaignDtos.OpenChecklist;
import com.example.cuutro_backend.repositories.AdminCampaignJdbcRepository;
import com.example.cuutro_backend.services.auth.JwtService;
import com.example.cuutro_backend.services.auth.MailService;
import com.example.cuutro_backend.utils.SecurityHeaderUtil;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AdminCampaignService {
    private final AdminCampaignJdbcRepository adminCampaignJdbcRepository;
    private final JwtService jwtService;
    private final MailService mailService;
    private final ObjectMapper objectMapper;

    @Value("${app.media.upload-root:uploads}")
    private String uploadRoot;

    private static final SecureRandom RANDOM = new SecureRandom();

    public AdminCampaignDetailResponse getDetail(UUID campaignId, String authorizationHeader) {
        requireAdmin(authorizationHeader);
        return loadDetailInternal(campaignId);
    }

    private AdminCampaignDetailResponse loadDetailInternal(UUID campaignId) {
        var coreOpt = adminCampaignJdbcRepository.findCampaignCore(campaignId);
        if (coreOpt.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy chiến dịch");
        }
        var core = coreOpt.get();
        Optional<UUID> yeuCauId = adminCampaignJdbcRepository.findYeuCauId(campaignId);
        AdminCampaignDtos.YeuCauBlock yeuCau = yeuCauId
                .flatMap(adminCampaignJdbcRepository::findYeuCauBlock)
                .orElse(new AdminCampaignDtos.YeuCauBlock(null, "", "", "", null, null));

        var needs = adminCampaignJdbcRepository.findTopOpenNeeds(campaignId, 5);
        var team = adminCampaignJdbcRepository.findTeamMembers(campaignId);
        long needCount = adminCampaignJdbcRepository.countOpenNeeds(campaignId);
        long teamCount = adminCampaignJdbcRepository.countTeamMembers(campaignId);

        boolean hasName = core.name() != null && !core.name().isBlank();
        boolean hasSchedule = core.fundraisingStartAt() != null
                && core.fundraisingEndAt() != null
                && core.fundraisingEndAt().isAfter(core.fundraisingStartAt());
        boolean hasNeeds = needCount > 0;
        boolean hasTeam = teamCount > 0;
        boolean hasOps = core.stagingPointCount() > 0;
        boolean isReady = "READY".equalsIgnoreCase(String.valueOf(core.status()));

        var checklist = new OpenChecklist(hasName, hasSchedule, hasNeeds, hasTeam, hasOps, isReady);
        var last = adminCampaignJdbcRepository.findLastOpenNotification(campaignId).orElse(null);
        var recipients = adminCampaignJdbcRepository.findMailRecipients(campaignId);
        var stagingOptions = adminCampaignJdbcRepository.listStagingPointOptionsForCampaign(campaignId);
        var stagingPoints = adminCampaignJdbcRepository.listCampaignStagingPoints(campaignId);

        return new AdminCampaignDetailResponse(core, yeuCau, needs, team, checklist, last, recipients, stagingOptions, stagingPoints);
    }

    @Transactional
    public AdminCampaignDtos.CampaignCoverUploadResponse uploadCover(UUID campaignId, MultipartFile file, String authorizationHeader) {
        JwtService.TokenPrincipal admin = requireAdmin(authorizationHeader);
        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Vui lòng chọn file ảnh");
        }
        String ct = file.getContentType() == null ? "" : file.getContentType().toLowerCase(Locale.ROOT);
        if (!ct.startsWith("image/")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "File không phải ảnh");
        }
        if (file.getSize() > 3_000_000) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Ảnh quá lớn (tối đa 3MB)");
        }

        // ensure campaign exists
        if (adminCampaignJdbcRepository.findCampaignCore(campaignId).isEmpty()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy chiến dịch");
        }

        String ext = "png";
        String original = file.getOriginalFilename() == null ? "" : file.getOriginalFilename().toLowerCase(Locale.ROOT);
        if (original.endsWith(".jpg") || original.endsWith(".jpeg")) ext = "jpg";
        else if (original.endsWith(".webp")) ext = "webp";
        else if (original.endsWith(".gif")) ext = "gif";
        else if (original.endsWith(".png")) ext = "png";

        String name = "cover-" + UUID.randomUUID() + "." + ext;
        Path relative = Paths.get("campaigns", campaignId.toString(), name);
        Path target = resolveUploadRoot().resolve(relative).normalize();
        byte[] bytes;
        try {
            Files.createDirectories(target.getParent());
            bytes = file.getBytes();
            Files.write(target, bytes);
        } catch (Exception ex) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Không lưu được ảnh");
        }
        String url = "/media/" + relative.toString().replace('\\', '/');
        UUID attachmentId = adminCampaignJdbcRepository.insertAttachment(admin.userId(), url, ct, bytes.length, ext);
        adminCampaignJdbcRepository.insertEntityAttachment("chien_dich", campaignId, attachmentId);
        return new AdminCampaignDtos.CampaignCoverUploadResponse(url);
    }

    @Transactional
    public void clearCover(UUID campaignId, String authorizationHeader) {
        requireAdmin(authorizationHeader);
        if (adminCampaignJdbcRepository.findCampaignCore(campaignId).isEmpty()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy chiến dịch");
        }
        adminCampaignJdbcRepository.deleteEntityAttachments("chien_dich", campaignId);
    }

    @Transactional
    public void linkStagingPoint(UUID campaignId, UUID stagingPointId, boolean forceReassign, String authorizationHeader) {
        requireAdmin(authorizationHeader);
        if (stagingPointId == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Thiếu stagingPointId");
        }
        if (adminCampaignJdbcRepository.findCampaignCore(campaignId).isEmpty()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy chiến dịch");
        }
        int updated = adminCampaignJdbcRepository.linkStagingPointToCampaign(stagingPointId, campaignId);
        if (updated == 0) {
            // insert ignore conflict returns 0 when already linked in some drivers; treat as ok.
            return;
        }
    }

    @Transactional
    public void unlinkStagingPoint(UUID campaignId, UUID stagingPointId, String authorizationHeader) {
        requireAdmin(authorizationHeader);
        if (stagingPointId == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Thiếu stagingPointId");
        }
        int updated = adminCampaignJdbcRepository.unlinkStagingPointFromCampaign(stagingPointId, campaignId);
        if (updated == 0) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy liên kết điểm tập kết");
        }
    }

    @Transactional
    public void patchCampaign(UUID campaignId, AdminCampaignPatchRequest req, String authorizationHeader) {
        requireAdmin(authorizationHeader);
        int n = adminCampaignJdbcRepository.updateCampaignFields(
                campaignId,
                req.name(),
                req.description(),
                req.publicSlug(),
                req.fundraisingStartAt(),
                req.fundraisingEndAt()
        );
        if (n == 0) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không cập nhật được chiến dịch");
        }
    }

    @Transactional
    public CampaignOpenResponse openCampaign(UUID campaignId, String authorizationHeader) {
        JwtService.TokenPrincipal admin = requireAdmin(authorizationHeader);
        Optional<String> st = adminCampaignJdbcRepository.findCampaignStatus(campaignId);
        if (st.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy chiến dịch");
        }
        String status = st.get();
        if ("FUNDRAISING_OPEN".equalsIgnoreCase(status)) {
            Instant opened = adminCampaignJdbcRepository.findOpenedAt(campaignId).orElse(null);
            return new CampaignOpenResponse(campaignId, status, opened);
        }
        if (!"READY".equalsIgnoreCase(status)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Chiến dịch không ở trạng thái chờ mở (READY)");
        }
        var detail = loadDetailInternal(campaignId);
        if (!detail.checklist().allOk()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Chưa đủ điều kiện mở chiến dịch");
        }
        int updated = adminCampaignJdbcRepository.transitionCampaignToFundraisingOpen(campaignId, admin.userId());
        if (updated == 0) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Không thể mở chiến dịch");
        }
        Instant openedAt = adminCampaignJdbcRepository.findOpenedAt(campaignId).orElse(Instant.now());
        return new CampaignOpenResponse(campaignId, "FUNDRAISING_OPEN", openedAt);
    }

    @Transactional
    public CampaignOpenNotificationResponse sendOpenNotification(
            UUID campaignId,
            CampaignOpenNotificationRequest req,
            String authorizationHeader
    ) {
        JwtService.TokenPrincipal admin = requireAdmin(authorizationHeader);
        Optional<String> st = adminCampaignJdbcRepository.findCampaignStatus(campaignId);
        if (st.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy chiến dịch");
        }
        if (!"FUNDRAISING_OPEN".equalsIgnoreCase(st.get())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cần mở chiến dịch trước khi gửi thông báo");
        }
        boolean hasRecipients = req.recipientUserIds() != null && !req.recipientUserIds().isEmpty();
        if (!req.sendTestToSelf() && !hasRecipients) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Chưa chọn người nhận");
        }
        var core = adminCampaignJdbcRepository.findCampaignCore(campaignId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy chiến dịch"));

        String subject = req.subject() == null ? "" : req.subject().trim();
        if (subject.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Thiếu tiêu đề email");
        }
        String custom = req.customMessage() == null ? "" : req.customMessage();
        String sigMode = req.signatureMode() == null ? "VISUAL" : req.signatureMode().trim().toUpperCase(Locale.ROOT);
        if (!isAllowedSignatureMode(sigMode)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "signatureMode không hợp lệ");
        }

        UUID signedAttId = null;
        if (req.signaturePngBase64() != null && !req.signaturePngBase64().isBlank()) {
            signedAttId = storeSignaturePng(admin.userId(), campaignId, req.signaturePngBase64());
        }

        String verifyToken = req.includeSignedPdf() ? randomToken(24) : null;
        String documentHash = req.includeSignedPdf() ? randomHash() : null;

        List<MailRecipient> targets = new ArrayList<>();
        if (req.sendTestToSelf()) {
            adminCampaignJdbcRepository.findUserRecipient(admin.userId()).ifPresent(targets::add);
        } else {
            LinkedHashMap<String, MailRecipient> uniq = new LinkedHashMap<>();
            for (UUID uid : req.recipientUserIds()) {
                adminCampaignJdbcRepository.findUserRecipient(uid).ifPresent(r -> {
                    if (r.email() != null && !r.email().isBlank()) {
                        uniq.putIfAbsent(r.email().toLowerCase(Locale.ROOT), r);
                    }
                });
            }
            if (req.sendCopyToSelf()) {
                adminCampaignJdbcRepository.findUserRecipient(admin.userId()).ifPresent(r -> {
                    if (r.email() != null && !r.email().isBlank()) {
                        uniq.putIfAbsent(r.email().toLowerCase(Locale.ROOT), r);
                    }
                });
            }
            targets.addAll(uniq.values());
        }

        String bodyBase = buildMailBody(core, custom, sigMode, verifyToken, documentHash, req.includeSignedPdf());

        record Attempt(MailRecipient recipient, boolean ok, String err) {
        }
        List<Attempt> attempts = new ArrayList<>();
        int success = 0;
        int failed = 0;
        for (MailRecipient t : targets) {
            if (t.email() == null || t.email().isBlank()) {
                failed++;
                attempts.add(new Attempt(t, false, "Thiếu email"));
                continue;
            }
            try {
                String body = req.sendTestToSelf() ? "[TEST]\n" + bodyBase : bodyBase;
                mailService.sendPlainText(t.email(), subject, body);
                success++;
                attempts.add(new Attempt(t, true, null));
            } catch (Exception ex) {
                failed++;
                String msg = ex.getMessage() == null ? "Gửi thất bại" : ex.getMessage();
                attempts.add(new Attempt(t, false, msg));
            }
        }

        String batchStatus;
        if (success == 0 && failed > 0) {
            batchStatus = "FAILED";
        } else if (failed > 0) {
            batchStatus = "PARTIAL_FAILED";
        } else {
            batchStatus = "SENT";
        }

        UUID notifId = UUID.randomUUID();
        String payloadJson = buildPayloadJson(campaignId, core.name(), verifyToken, documentHash);
        adminCampaignJdbcRepository.insertCampaignOpenNotification(
                notifId,
                campaignId,
                admin.userId(),
                batchStatus,
                subject,
                bodyBase,
                custom,
                attempts.size(),
                success,
                failed,
                req.sendTestToSelf(),
                req.includeSignedPdf(),
                sigMode,
                admin.userId(),
                null,
                null,
                Instant.now(),
                signedAttId,
                verifyToken,
                documentHash,
                payloadJson
        );

        for (Attempt a : attempts) {
            MailRecipient t = a.recipient();
            String delivery = a.ok() ? "SENT" : "FAILED";
            Timestamp sentTs = a.ok() ? Timestamp.from(Instant.now()) : null;
            Timestamp failTs = a.ok() ? null : Timestamp.from(Instant.now());
            adminCampaignJdbcRepository.insertNotificationRecipient(
                    UUID.randomUUID(),
                    notifId,
                    t.userId(),
                    t.email(),
                    t.fullName(),
                    t.accountRole(),
                    delivery,
                    a.err(),
                    sentTs,
                    failTs
            );
        }

        Instant sentAt = "SENT".equals(batchStatus) || "PARTIAL_FAILED".equals(batchStatus) ? Instant.now() : null;
        adminCampaignJdbcRepository.updateChienDichAfterNotification(campaignId, notifId, batchStatus, sentAt);

        if (req.saveAuditLog()) {
            try {
                String audit = objectMapper.writeValueAsString(
                        Map.of("notificationId", notifId.toString(), "status", batchStatus)
                );
                adminCampaignJdbcRepository.insertAuditLog(admin.userId(), campaignId, "CAMPAIGN_OPEN_NOTIFY", audit);
            } catch (JsonProcessingException ignored) {
                adminCampaignJdbcRepository.insertAuditLog(
                        admin.userId(),
                        campaignId,
                        "CAMPAIGN_OPEN_NOTIFY",
                        "{}"
                );
            }
        }

        return new CampaignOpenNotificationResponse(
                notifId,
                batchStatus,
                attempts.size(),
                success,
                failed,
                verifyToken,
                documentHash
        );
    }

    private String buildPayloadJson(UUID campaignId, String name, String verifyToken, String documentHash) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("campaignId", campaignId.toString());
        m.put("campaignName", name);
        m.put("verifyToken", verifyToken);
        m.put("documentHash", documentHash);
        try {
            return objectMapper.writeValueAsString(m);
        } catch (JsonProcessingException e) {
            return "{}";
        }
    }

    private boolean isAllowedSignatureMode(String m) {
        return "NONE".equals(m) || "VISUAL".equals(m) || "VISUAL_QR".equals(m);
    }

    private String buildMailBody(
            AdminCampaignDtos.CampaignCore core,
            String custom,
            String sigMode,
            String verifyToken,
            String documentHash,
            boolean includeSigned
    ) {
        StringBuilder sb = new StringBuilder();
        sb.append("Kính gửi Anh/Chị,\n\n");
        sb.append("TiNi Relief thông báo chiến dịch sau đã được mở:\n");
        sb.append("Chiến dịch: ").append(core.name()).append("\n");
        sb.append("Slug: ").append(core.publicSlug()).append("\n");
        if (core.fundraisingStartAt() != null) {
            sb.append("Bắt đầu: ").append(core.fundraisingStartAt()).append("\n");
        }
        if (core.fundraisingEndAt() != null) {
            sb.append("Kết thúc dự kiến: ").append(core.fundraisingEndAt()).append("\n");
        }
        sb.append("\nLời nhắn:\n").append(custom.isBlank() ? "—" : custom).append("\n\n");
        sb.append("Kiểu ký: ").append(sigMode).append("\n");
        if (includeSigned) {
            sb.append("Xác minh (nội bộ): verify_token=").append(verifyToken == null ? "—" : verifyToken);
            sb.append(" · document_hash=").append(documentHash == null ? "—" : documentHash).append("\n");
        }
        sb.append("\nTrân trọng,\nBan vận hành TiNi Relief");
        return sb.toString();
    }

    private UUID storeSignaturePng(UUID uploaderId, UUID campaignId, String base64) {
        String payload = base64.contains(",") ? base64.substring(base64.indexOf(',') + 1) : base64;
        byte[] bytes = Base64.getDecoder().decode(payload.getBytes(StandardCharsets.UTF_8));
        if (bytes.length > 4_000_000) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Chữ ký quá lớn");
        }
        String name = "sig-" + UUID.randomUUID() + ".png";
        Path relative = Paths.get("campaigns", campaignId.toString(), name);
        Path target = resolveUploadRoot().resolve(relative).normalize();
        try {
            Files.createDirectories(target.getParent());
            Files.write(target, bytes);
        } catch (Exception ex) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Không lưu được chữ ký");
        }
        String url = "/media/" + relative.toString().replace('\\', '/');
        return adminCampaignJdbcRepository.insertAttachment(uploaderId, url, "image/png", bytes.length, "png");
    }

    private Path resolveUploadRoot() {
        Path path = Paths.get(uploadRoot);
        if (!path.isAbsolute()) {
            path = Paths.get(System.getProperty("user.dir")).resolve(path);
        }
        return path.normalize();
    }

    private static String randomToken(int bytes) {
        byte[] buf = new byte[bytes];
        RANDOM.nextBytes(buf);
        return HexFormat.of().formatHex(buf);
    }

    private static String randomHash() {
        try {
            byte[] buf = new byte[16];
            RANDOM.nextBytes(buf);
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            return HexFormat.of().formatHex(md.digest(buf)).substring(0, 32);
        } catch (Exception e) {
            return randomToken(16);
        }
    }

    private JwtService.TokenPrincipal requireAdmin(String authorizationHeader) {
        String token = SecurityHeaderUtil.extractBearerToken(authorizationHeader);
        if (token == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Cần đăng nhập quản trị");
        }
        JwtService.TokenPrincipal p;
        try {
            p = jwtService.validateRefreshToken(token);
        } catch (Exception ex) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Phiên đăng nhập không hợp lệ");
        }
        if (p.role() == null || !"ADMIN".equalsIgnoreCase(p.role())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Chỉ quản trị viên được thao tác");
        }
        return p;
    }
}
