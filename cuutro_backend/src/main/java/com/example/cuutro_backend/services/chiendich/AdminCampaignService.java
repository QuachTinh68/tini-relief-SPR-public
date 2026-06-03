package com.example.cuutro_backend.services.chiendich;

import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.sql.Timestamp;
import java.time.Instant;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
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

import com.example.cuutro_backend.constants.Roles;
import com.example.cuutro_backend.dtos.admin.campaigns.AdminCampaignDtos;
import com.example.cuutro_backend.dtos.admin.campaigns.AdminCampaignDtos.AdminCampaignDetailResponse;
import com.example.cuutro_backend.dtos.admin.campaigns.AdminCampaignDtos.AdminCampaignPatchRequest;
import com.example.cuutro_backend.dtos.admin.campaigns.AdminCampaignDtos.CampaignOpenNotificationRequest;
import com.example.cuutro_backend.dtos.admin.campaigns.AdminCampaignDtos.CampaignOpenNotificationResponse;
import com.example.cuutro_backend.dtos.admin.campaigns.AdminCampaignDtos.CampaignOpenResponse;
import com.example.cuutro_backend.dtos.admin.campaigns.AdminCampaignDtos.MailRecipient;
import com.example.cuutro_backend.dtos.admin.campaigns.AdminCampaignDtos.OpenChecklist;
import com.example.cuutro_backend.repositories.AdminCampaignJdbcRepository;
import com.example.cuutro_backend.repositories.AdminYeuCauJdbcRepository;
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
    private final AdminYeuCauJdbcRepository adminYeuCauJdbcRepository;
    private final JwtService jwtService;
    private final MailService mailService;
    private final ObjectMapper objectMapper;

    @Value("${app.media.upload-root:uploads}")
    private String uploadRoot;
    @Value("${app.public-base-url:http://localhost:5173}")
    private String publicBaseUrl;

    private static final SecureRandom RANDOM = new SecureRandom();
    private static final ZoneId VIETNAM_ZONE = ZoneId.of("Asia/Ho_Chi_Minh");
    private static final DateTimeFormatter MAIL_TIME_FORMAT =
            DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm").withZone(VIETNAM_ZONE);

    public AdminCampaignDetailResponse getDetail(UUID campaignId, String authorizationHeader) {
        requireAdmin(authorizationHeader);
        return loadDetailInternal(campaignId);
    }

    public List<AdminCampaignDtos.CategoryOption> listCategoryOptions(String authorizationHeader) {
        requireAdmin(authorizationHeader);
        return adminCampaignJdbcRepository.listCategoryOptions();
    }

    @Transactional
    public void setPrimaryCategory(UUID campaignId, UUID categoryId, String authorizationHeader) {
        requireAdmin(authorizationHeader);
        if (adminCampaignJdbcRepository.findCampaignCore(campaignId).isEmpty()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy chiến dịch");
        }
        // allow null => clear categories
        if (categoryId != null) {
            boolean exists = adminCampaignJdbcRepository.listCategoryOptions()
                    .stream()
                    .anyMatch(o -> categoryId.equals(o.id()));
            if (!exists) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Danh mục không hợp lệ");
            }
        }
        adminCampaignJdbcRepository.setPrimaryCategory(campaignId, categoryId);
    }

    public List<AdminCampaignDtos.CampaignNeedRow> listNeeds(UUID campaignId, String authorizationHeader) {
        requireAdmin(authorizationHeader);
        if (adminCampaignJdbcRepository.findCampaignCore(campaignId).isEmpty()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy chiến dịch");
        }
        return adminCampaignJdbcRepository.listCampaignNeeds(campaignId);
    }

    public List<AdminCampaignDtos.RequestNeedRow> listRequestNeeds(UUID campaignId, String authorizationHeader) {
        requireAdmin(authorizationHeader);
        UUID yeuCauId = adminCampaignJdbcRepository.findYeuCauId(campaignId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Chiến dịch chưa gắn yêu cầu gốc"));
        return adminCampaignJdbcRepository.listRequestNeeds(yeuCauId);
    }

    @Transactional
    public AdminCampaignDtos.RequestNeedRow createRequestNeed(
            UUID campaignId,
            AdminCampaignDtos.RequestNeedUpsertRequest body,
            String authorizationHeader
    ) {
        requireAdmin(authorizationHeader);
        requireRequestNeedBody(body);
        requireEditableNeeds(campaignId);
        UUID yeuCauId = adminCampaignJdbcRepository.findYeuCauId(campaignId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Chiến dịch chưa gắn yêu cầu gốc"));
        UUID id = adminCampaignJdbcRepository.createRequestNeed(yeuCauId, normalizeRequestNeedBody(body));
        adminCampaignJdbcRepository.replaceCampaignNeedsFromRequest(campaignId, yeuCauId);
        return adminCampaignJdbcRepository.listRequestNeeds(yeuCauId)
                .stream()
                .filter(r -> id.equals(r.id()))
                .findFirst()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Không thể tải nhu cầu sau khi tạo"));
    }

    @Transactional
    public AdminCampaignDtos.RequestNeedRow updateRequestNeed(
            UUID campaignId,
            UUID requestNeedId,
            AdminCampaignDtos.RequestNeedUpsertRequest body,
            String authorizationHeader
    ) {
        requireAdmin(authorizationHeader);
        requireRequestNeedBody(body);
        requireEditableNeeds(campaignId);
        UUID yeuCauId = adminCampaignJdbcRepository.findYeuCauId(campaignId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Chiến dịch chưa gắn yêu cầu gốc"));
        int updated = adminCampaignJdbcRepository.updateRequestNeed(requestNeedId, yeuCauId, normalizeRequestNeedBody(body));
        if (updated <= 0) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy nhu cầu để cập nhật");
        }
        adminCampaignJdbcRepository.replaceCampaignNeedsFromRequest(campaignId, yeuCauId);
        return adminCampaignJdbcRepository.listRequestNeeds(yeuCauId)
                .stream()
                .filter(r -> requestNeedId.equals(r.id()))
                .findFirst()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Không thể tải nhu cầu sau khi cập nhật"));
    }

    @Transactional
    public void deleteRequestNeed(UUID campaignId, UUID requestNeedId, String authorizationHeader) {
        requireAdmin(authorizationHeader);
        requireEditableNeeds(campaignId);
        UUID yeuCauId = adminCampaignJdbcRepository.findYeuCauId(campaignId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Chiến dịch chưa gắn yêu cầu gốc"));
        int deleted = adminCampaignJdbcRepository.deleteRequestNeed(requestNeedId, yeuCauId);
        if (deleted <= 0) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy nhu cầu để xóa");
        }
        adminCampaignJdbcRepository.replaceCampaignNeedsFromRequest(campaignId, yeuCauId);
    }

    @Transactional
    public AdminCampaignDtos.CampaignNeedRow createNeed(
            UUID campaignId,
            AdminCampaignDtos.CampaignNeedUpsertRequest body,
            String authorizationHeader
    ) {
        requireAdmin(authorizationHeader);
        requireNeedBody(body);
        if (adminCampaignJdbcRepository.findCampaignCore(campaignId).isEmpty()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy chiến dịch");
        }
        UUID id = adminCampaignJdbcRepository.createCampaignNeed(campaignId, normalizeNeedBody(body));
        return adminCampaignJdbcRepository.listCampaignNeeds(campaignId)
                .stream()
                .filter(r -> id.equals(r.id()))
                .findFirst()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Không thể tải nhu cầu sau khi tạo"));
    }

    @Transactional
    public AdminCampaignDtos.CampaignNeedRow updateNeed(
            UUID campaignId,
            UUID needId,
            AdminCampaignDtos.CampaignNeedUpsertRequest body,
            String authorizationHeader
    ) {
        requireAdmin(authorizationHeader);
        requireNeedBody(body);
        if (adminCampaignJdbcRepository.findCampaignCore(campaignId).isEmpty()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy chiến dịch");
        }
        int updated = adminCampaignJdbcRepository.updateCampaignNeed(needId, campaignId, normalizeNeedBody(body));
        if (updated <= 0) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy nhu cầu để cập nhật");
        }
        return adminCampaignJdbcRepository.listCampaignNeeds(campaignId)
                .stream()
                .filter(r -> needId.equals(r.id()))
                .findFirst()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Không thể tải nhu cầu sau khi cập nhật"));
    }

    @Transactional
    public void deleteNeed(UUID campaignId, UUID needId, String authorizationHeader) {
        requireAdmin(authorizationHeader);
        if (adminCampaignJdbcRepository.findCampaignCore(campaignId).isEmpty()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy chiến dịch");
        }
        int deleted = adminCampaignJdbcRepository.deleteCampaignNeed(needId, campaignId);
        if (deleted <= 0) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy nhu cầu để xóa");
        }
    }

    private void requireNeedBody(AdminCampaignDtos.CampaignNeedUpsertRequest body) {
        if (body == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Dữ liệu nhu cầu không hợp lệ");
        }
        String kind = body.kind() == null ? "" : body.kind().trim().toUpperCase(Locale.ROOT);
        if (!("CASH".equals(kind) || "ITEM".equals(kind) || "ASSET".equals(kind))) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Loại nhu cầu không hợp lệ");
        }
        String name = body.name() == null ? "" : body.name().trim();
        if (name.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Vui lòng nhập tên nhu cầu");
        }
        if ("CASH".equals(kind)) {
            if (body.requiredAmount() == null || body.requiredAmount().signum() <= 0) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Vui lòng nhập số tiền mục tiêu (> 0)");
            }
        } else {
            if (body.requiredQty() == null || body.requiredQty().signum() <= 0) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Vui lòng nhập số lượng mục tiêu (> 0)");
            }
            String unit = body.unit() == null ? "" : body.unit().trim();
            if (unit.isBlank()) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Vui lòng nhập đơn vị");
            }
        }
    }

    private AdminCampaignDtos.CampaignNeedUpsertRequest normalizeNeedBody(AdminCampaignDtos.CampaignNeedUpsertRequest body) {
        String kind = body.kind() == null ? "" : body.kind().trim().toUpperCase(Locale.ROOT);
        String name = body.name() == null ? "" : body.name().trim();
        String unit = body.unit() == null ? "" : body.unit().trim();
        int pr = body.priority() == null ? 3 : body.priority();
        if ("CASH".equals(kind)) {
            return new AdminCampaignDtos.CampaignNeedUpsertRequest(kind, name, "đ", null, body.requiredAmount(), pr);
        }
        return new AdminCampaignDtos.CampaignNeedUpsertRequest(kind, name, unit, body.requiredQty(), null, pr);
    }

    private void requireRequestNeedBody(AdminCampaignDtos.RequestNeedUpsertRequest body) {
        if (body == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Dữ liệu nhu cầu không hợp lệ");
        }
        String kind = body.kind() == null ? "" : body.kind().trim().toUpperCase(Locale.ROOT);
        if (!("CASH".equals(kind) || "ITEM".equals(kind) || "ASSET".equals(kind))) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Loại nhu cầu không hợp lệ");
        }
        String name = body.name() == null ? "" : body.name().trim();
        if (name.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Vui lòng nhập tên nhu cầu");
        }
        if ("CASH".equals(kind)) {
            if (body.amount() == null || body.amount().signum() <= 0) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Vui lòng nhập số tiền mục tiêu (> 0)");
            }
        } else {
            if (body.qty() == null || body.qty().signum() <= 0) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Vui lòng nhập số lượng mục tiêu (> 0)");
            }
            String unit = body.unit() == null ? "" : body.unit().trim();
            if (unit.isBlank()) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Vui lòng nhập đơn vị");
            }
        }
    }

    private AdminCampaignDtos.RequestNeedUpsertRequest normalizeRequestNeedBody(AdminCampaignDtos.RequestNeedUpsertRequest body) {
        String kind = body.kind() == null ? "" : body.kind().trim().toUpperCase(Locale.ROOT);
        String name = body.name() == null ? "" : body.name().trim();
        String unit = body.unit() == null ? "" : body.unit().trim();
        String note = body.note() == null ? "" : body.note();
        if ("CASH".equals(kind)) {
            return new AdminCampaignDtos.RequestNeedUpsertRequest(kind, name, "đ", null, body.amount(), note);
        }
        return new AdminCampaignDtos.RequestNeedUpsertRequest(kind, name, unit, body.qty(), null, note);
    }

    private void requireEditableNeeds(UUID campaignId) {
        Optional<String> st = adminCampaignJdbcRepository.findCampaignStatus(campaignId);
        if (st.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy chiến dịch");
        }
        if (!"READY".equalsIgnoreCase(st.get())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Chỉ cho phép chỉnh nhu cầu khi chiến dịch đang ở trạng thái READY");
        }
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

        var needs = yeuCauId.isPresent()
                ? adminCampaignJdbcRepository.findTopRequestNeeds(yeuCauId.get(), 5)
                : List.<AdminCampaignDtos.NeedLine>of();
        var team = adminCampaignJdbcRepository.findTeamMembers(campaignId);
        long needCount = yeuCauId.isPresent()
                ? adminCampaignJdbcRepository.countRequestNeeds(yeuCauId.get())
                : 0;
        // "Đầu mối phụ trách" được hiểu là volunteer quản lý điểm tập kết của chiến dịch.
        long teamCount = adminCampaignJdbcRepository.countStagingPointVolunteers(campaignId);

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
        String rawStatus = req.status() == null ? null : req.status().trim().toUpperCase(Locale.ROOT);
        String nextStatus = null;
        if (rawStatus != null && !rawStatus.isBlank()) {
            // FUNDRAISING_OPEN phải đi qua flow "Mở chiến dịch" để check checklist + opened_at.
            if ("FUNDRAISING_OPEN".equals(rawStatus)) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Không thể set trạng thái FUNDRAISING_OPEN bằng PATCH. Vui lòng dùng nút “Mở chiến dịch”.");
            }
            if (!isAllowedCampaignStatus(rawStatus)) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Trạng thái không hợp lệ: " + rawStatus);
            }
            nextStatus = rawStatus;
        }
        int n = adminCampaignJdbcRepository.updateCampaignFields(
                campaignId,
                req.name(),
                req.description(),
                req.publicSlug(),
                nextStatus,
                req.fundraisingStartAt(),
                req.fundraisingEndAt()
        );
        if (n == 0) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không cập nhật được chiến dịch");
        }
    }

    private boolean isAllowedCampaignStatus(String status) {
        return status != null && switch (status) {
            case "READY",
                 "FUNDRAISING_CLOSED",
                 "CLOSED" -> true;
            default -> false;
        };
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
        adminCampaignJdbcRepository.findYeuCauId(campaignId).ifPresent(yeuCauId ->
                adminCampaignJdbcRepository.replaceCampaignNeedsFromRequest(campaignId, yeuCauId)
        );
        adminCampaignJdbcRepository.backfillNeedUnitValues(campaignId);
        int updated = adminCampaignJdbcRepository.transitionCampaignToFundraisingOpen(campaignId, admin.userId());
        if (updated == 0) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Không thể mở chiến dịch");
        }
        Instant openedAt = adminCampaignJdbcRepository.findOpenedAt(campaignId).orElse(Instant.now());
        return new CampaignOpenResponse(campaignId, "FUNDRAISING_OPEN", openedAt);
    }

    @Transactional
    public void deleteCampaign(UUID campaignId, String authorizationHeader) {
        requireAdmin(authorizationHeader);
        if (adminCampaignJdbcRepository.findCampaignCore(campaignId).isEmpty()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy chiến dịch");
        }
        UUID linkedYeuCauId = adminCampaignJdbcRepository.findYeuCauId(campaignId).orElse(null);
        int n = adminCampaignJdbcRepository.deleteCampaign(campaignId);
        if (n == 0) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không xóa được chiến dịch");
        }
        if (linkedYeuCauId != null) {
            // Trả yêu cầu liên kết về trạng thái VERIFIED để admin có thể tạo lại chiến dịch khác nếu cần
            adminYeuCauJdbcRepository.updateStatus(linkedYeuCauId, "VERIFIED", null);
        }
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
        var openNeeds = adminCampaignJdbcRepository.findTopOpenNeeds(campaignId, 8);
        var teamMembers = adminCampaignJdbcRepository.findTeamMembers(campaignId);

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
        byte[] signaturePngBytes = null;
        if (req.signaturePngBase64() != null && !req.signaturePngBase64().isBlank()) {
            signaturePngBytes = decodeSignaturePng(req.signaturePngBase64());
            signedAttId = storeSignaturePng(admin.userId(), campaignId, signaturePngBytes);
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

        String signatureInlineContentId = signaturePngBytes != null && signaturePngBytes.length > 0 ? "campaign-signature" : null;
        MailBodies mailBodies = buildMailBodies(
                core,
                openNeeds,
                teamMembers,
                custom,
                sigMode,
                verifyToken,
                documentHash,
                req.includeSignedPdf(),
                signatureInlineContentId
        );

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
                String htmlBody = req.sendTestToSelf()
                        ? buildTestHtmlWrapper(mailBodies.htmlBody())
                        : mailBodies.htmlBody();
                String textBody = req.sendTestToSelf()
                        ? "[TEST]\n" + mailBodies.textBody()
                        : mailBodies.textBody();
                String finalSubject = req.sendTestToSelf() ? "[TEST] " + subject : subject;
                List<MailService.InlineMailResource> inlineResources = signaturePngBytes == null || signaturePngBytes.length == 0
                        ? List.of()
                        : List.of(new MailService.InlineMailResource(signatureInlineContentId, signaturePngBytes, "image/png"));
                mailService.sendHtml(t.email(), finalSubject, htmlBody, textBody, inlineResources);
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
                mailBodies.htmlBody(),
                mailBodies.textBody(),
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

    private MailBodies buildMailBodies(
            AdminCampaignDtos.CampaignCore core,
            List<AdminCampaignDtos.NeedLine> needs,
            List<AdminCampaignDtos.TeamMember> teamMembers,
            String custom,
            String sigMode,
            String verifyToken,
            String documentHash,
            boolean includeSigned,
            String signatureInlineContentId
    ) {
        String campaignName = safeText(core.name());
        String campaignCode = formatCampaignCode(core.publicSlug(), core.id());
        String campaignLink = buildCampaignPublicUrl(core.id(), core.publicSlug());
        String areaLabel = safeText(core.areaLabel());
        String categoryLabel = safeText(core.categoryLabel());
        String description = safeText(core.description());
        String startLabel = formatInstant(core.fundraisingStartAt());
        String endLabel = formatInstant(core.fundraisingEndAt());
        String preparedAt = formatInstant(Instant.now());
        String preparedBy = resolvePreparedBy(teamMembers);
        String leadLine = resolveLeadLine(teamMembers);
        String scopeText = buildScopeText(categoryLabel, areaLabel);
        String signatureText = resolveSignatureText(sigMode, includeSigned, signatureInlineContentId != null && !signatureInlineContentId.isBlank());
        String needsHtml = buildNeedsHtml(needs);
        String needsText = buildNeedsText(needs);
        String safeCustom = custom == null ? "" : custom.trim();
        String signatureHtml = buildSignatureHtml(signatureText, signatureInlineContentId);

        String html = """
                <!doctype html>
                <html lang="vi">
                <head>
                  <meta charset="UTF-8" />
                  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
                  <title>%s</title>
                </head>
                <body style="margin:0;padding:24px;background:#f4fbf6;font-family:Arial,Helvetica,sans-serif;color:#132238;">
                  <div style="max-width:860px;margin:0 auto;background:#ffffff;border:1px solid #d7e9de;border-radius:18px;overflow:hidden;">
                    <div style="padding:18px 22px;background:#f8fbf9;border-bottom:1px solid #d7e9de;">
                      <div style="font-size:24px;font-weight:800;margin:0 0 8px;">Thông báo mở chiến dịch</div>
                      <div style="font-size:14px;line-height:1.6;color:#475569;">%s</div>
                    </div>
                    <div style="padding:20px 22px;">
                      <table style="width:100%%;border-collapse:collapse;font-size:14px;">
                        <tbody>
                          %s
                        </tbody>
                      </table>
                      <div style="margin-top:18px;padding:14px 16px;border:1px dashed #cce0d3;border-radius:14px;background:#f8fbf9;">
                        <div style="font-weight:800;margin-bottom:8px;">Chữ ký xác nhận trên biểu mẫu</div>
                        %s
                      </div>
                    </div>
                  </div>
                </body>
                </html>
                """.formatted(
                escapeHtml(subjectLine(core)),
                safeCustom.isBlank() ? "Biểu mẫu mở chiến dịch đã được lập và gửi kèm đầy đủ thông tin vận hành." : escapeHtml(safeCustom),
                buildMailTableRows(
                        campaignName,
                        description,
                        campaignCode,
                        campaignLink,
                        areaLabel,
                        startLabel,
                        endLabel,
                        needsHtml,
                        scopeText,
                        leadLine,
                        preparedBy,
                        preparedAt,
                        includeSigned,
                        verifyToken,
                        documentHash
                ),
                signatureHtml
        );

        StringBuilder sb = new StringBuilder();
        sb.append("Kính gửi Anh/Chị,\n\n");
        sb.append("Biểu mẫu mở chiến dịch đã sẵn sàng.\n\n");
        sb.append("Tên chiến dịch: ").append(campaignName.isBlank() ? "—" : campaignName).append("\n");
        sb.append("Mã chiến dịch: ").append(campaignCode).append("\n");
        sb.append("Link chiến dịch: ").append(campaignLink).append("\n");
        sb.append("Địa chỉ: ").append(areaLabel.isBlank() ? "—" : areaLabel).append("\n");
        sb.append("Thời gian triển khai: ").append(startLabel).append(" -> ").append(endLabel).append("\n");
        sb.append("Mục tiêu cụ thể: ").append(needsText).append("\n");
        sb.append("Phạm vi hỗ trợ: ").append(scopeText).append("\n");
        sb.append("Đầu mối: ").append(leadLine).append("\n");
        sb.append("Người lập biểu mẫu: ").append(preparedBy).append("\n");
        sb.append("Ngày giờ lập: ").append(preparedAt).append("\n");
        sb.append("\nDòng mô tả ngắn:\n").append(safeCustom.isBlank() ? "—" : safeCustom).append("\n\n");
        sb.append("Chữ ký xác nhận: ").append(signatureText).append("\n");
        if (includeSigned) {
            sb.append("Xác minh (nội bộ): verify_token=").append(verifyToken == null ? "—" : verifyToken);
            sb.append(" · document_hash=").append(documentHash == null ? "—" : documentHash).append("\n");
        }
        sb.append("\nTrân trọng,\nBan vận hành TiNi Relief");
        return new MailBodies(html, sb.toString());
    }

    private String buildMailTableRows(
            String campaignName,
            String description,
            String campaignCode,
            String campaignLink,
            String areaLabel,
            String startLabel,
            String endLabel,
            String needsHtml,
            String scopeText,
            String leadLine,
            String preparedBy,
            String preparedAt,
            boolean includeSigned,
            String verifyToken,
            String documentHash
    ) {
        StringBuilder sb = new StringBuilder();
        appendTableRow(sb, "Tên chiến dịch", """
                <div style="font-weight:700;color:#132238;">%s</div>
                <div style="margin-top:4px;font-size:13px;color:#5e6f89;line-height:1.55;">%s</div>
                """.formatted(
                escapeHtml(campaignName.isBlank() ? "—" : campaignName),
                escapeHtml(description.isBlank() ? "—" : description)
        ));
        appendTableRow(sb, "Mã chiến dịch", "<div style=\"font-weight:700;color:#132238;\">%s</div>".formatted(escapeHtml(campaignCode)));
        appendTableRow(sb, "Link chiến dịch", """
                <a href="%s" style="color:#0f62fe;text-decoration:none;font-weight:700;word-break:break-all;">%s</a>
                <div style="margin-top:4px;font-size:13px;color:#5e6f89;line-height:1.55;">Dùng để truy cập nhanh trang chiến dịch.</div>
                """.formatted(escapeHtml(campaignLink), escapeHtml(campaignLink)));
        appendTableRow(sb, "Địa chỉ", "<div style=\"font-weight:700;color:#132238;\">%s</div>".formatted(escapeHtml(areaLabel.isBlank() ? "—" : areaLabel)));
        appendTableRow(sb, "Thời gian triển khai", """
                <div style="font-weight:700;color:#132238;">%s &rarr; %s</div>
                """.formatted(escapeHtml(startLabel), escapeHtml(endLabel)));
        appendTableRow(sb, "Mục tiêu cụ thể", needsHtml);
        appendTableRow(sb, "Phạm vi hỗ trợ", "<div style=\"font-weight:700;color:#132238;\">%s</div>".formatted(escapeHtml(scopeText)));
        appendTableRow(sb, "Đầu mối", "<div style=\"font-weight:700;color:#132238;\">%s</div>".formatted(escapeHtml(leadLine)));
        appendTableRow(sb, "Người lập biểu mẫu", "<div style=\"font-weight:700;color:#132238;\">%s</div>".formatted(escapeHtml(preparedBy)));
        appendTableRow(sb, "Ngày giờ lập", "<div style=\"font-weight:700;color:#132238;\">%s</div>".formatted(escapeHtml(preparedAt)));
        if (includeSigned) {
            appendTableRow(sb, "Xác minh nội bộ", """
                    <div style="font-weight:700;color:#132238;">verify_token=%s</div>
                    <div style="margin-top:4px;font-size:13px;color:#5e6f89;line-height:1.55;">document_hash=%s</div>
                    """.formatted(escapeHtml(safeText(verifyToken).isBlank() ? "—" : verifyToken),
                    escapeHtml(safeText(documentHash).isBlank() ? "—" : documentHash)));
        }
        return sb.toString();
    }

    private void appendTableRow(StringBuilder sb, String label, String valueHtml) {
        sb.append("""
                <tr>
                  <th style="width:220px;padding:12px 14px;border-bottom:1px solid #eef2ef;background:#fafcfb;text-align:left;font-size:12px;letter-spacing:.04em;text-transform:uppercase;color:#5a6d82;vertical-align:top;">%s</th>
                  <td style="padding:12px 14px;border-bottom:1px solid #eef2ef;vertical-align:top;font-size:14px;color:#22354c;">%s</td>
                </tr>
                """.formatted(escapeHtml(label), valueHtml));
    }

    private String buildNeedsHtml(List<AdminCampaignDtos.NeedLine> needs) {
        if (needs == null || needs.isEmpty()) {
            return "<div style=\"font-size:13px;color:#5e6f89;line-height:1.55;\">Chưa có hạng mục nhu cầu.</div>";
        }
        StringBuilder sb = new StringBuilder("<div>");
        for (AdminCampaignDtos.NeedLine need : needs) {
            String value = formatNeedValue(need);
            sb.append("""
                    <div style="border:1px solid #deebe3;background:#f9fcfa;border-radius:12px;padding:9px 12px;font-size:13px;color:#1f3b55;margin-bottom:8px;">
                      <strong>%s</strong>: %s
                    </div>
                    """.formatted(escapeHtml(safeText(need.name()).isBlank() ? "Nhu cầu" : need.name()), escapeHtml(value)));
        }
        sb.append("</div>");
        return sb.toString();
    }

    private String buildNeedsText(List<AdminCampaignDtos.NeedLine> needs) {
        if (needs == null || needs.isEmpty()) return "Chưa có hạng mục nhu cầu.";
        return needs.stream()
                .map(need -> (safeText(need.name()).isBlank() ? "Nhu cầu" : need.name()) + ": " + formatNeedValue(need))
                .reduce((a, b) -> a + "; " + b)
                .orElse("Chưa có hạng mục nhu cầu.");
    }

    private String formatNeedValue(AdminCampaignDtos.NeedLine need) {
        if ("CASH".equalsIgnoreCase(safeText(need.kind()))) {
            return formatMoney(need.requiredAmount());
        }
        String qty = need.requiredQty() == null ? "0" : need.requiredQty().stripTrailingZeros().toPlainString();
        String unit = safeText(need.unit());
        return unit.isBlank() ? qty : qty + " " + unit;
    }

    private String formatMoney(java.math.BigDecimal value) {
        java.text.NumberFormat format = java.text.NumberFormat.getNumberInstance(new Locale("vi", "VN"));
        return format.format(value == null ? java.math.BigDecimal.ZERO : value) + " đ";
    }

    private String buildCampaignPublicUrl(UUID campaignId, String publicSlug) {
        String base = safeText(publicBaseUrl).replaceAll("/+$", "");
        String slug = safeText(publicSlug);
        String path = slug.isBlank() ? "/campaigns/" + campaignId : "/campaigns/" + slug;
        return (base.isBlank() ? "http://localhost:5173" : base) + path;
    }

    private String formatCampaignCode(String publicSlug, UUID campaignId) {
        String slug = safeText(publicSlug);
        if (!slug.isBlank()) {
            String[] parts = slug.split("-");
            for (int i = parts.length - 1; i >= 0; i--) {
                if (!parts[i].isBlank()) return parts[i];
            }
            return slug;
        }
        String compact = safeText(campaignId).replace("-", "");
        if (compact.isBlank()) return "—";
        return compact.length() > 8 ? compact.substring(compact.length() - 8) : compact;
    }

    private String buildScopeText(String categoryLabel, String areaLabel) {
        String category = categoryLabel.isBlank() ? "người dân bị ảnh hưởng thiên tai" : categoryLabel;
        String area = areaLabel.isBlank() ? "địa bàn chiến dịch" : areaLabel;
        return "Ưu tiên " + category + " tại " + area + " và vùng lân cận.";
    }

    private String resolveLeadLine(List<AdminCampaignDtos.TeamMember> teamMembers) {
        if (teamMembers == null || teamMembers.isEmpty()) return "Ban vận hành chiến dịch";
        AdminCampaignDtos.TeamMember lead = teamMembers.get(0);
        List<String> bits = new ArrayList<>();
        if (!safeText(lead.fullName()).isBlank()) bits.add(lead.fullName());
        if (!safeText(lead.roleName()).isBlank()) bits.add(lead.roleName());
        if (!safeText(lead.email()).isBlank()) bits.add(lead.email());
        return bits.isEmpty() ? "Ban vận hành chiến dịch" : String.join(" · ", bits);
    }

    private String resolvePreparedBy(List<AdminCampaignDtos.TeamMember> teamMembers) {
        if (teamMembers == null || teamMembers.isEmpty()) return "Quản trị viên";
        AdminCampaignDtos.TeamMember lead = teamMembers.get(0);
        if (safeText(lead.fullName()).isBlank() && safeText(lead.roleName()).isBlank()) return "Quản trị viên";
        return safeText(lead.fullName()).isBlank()
                ? lead.roleName()
                : safeText(lead.roleName()).isBlank()
                        ? lead.fullName()
                        : lead.fullName() + " · " + lead.roleName();
    }

    private String resolveSignatureText(String sigMode, boolean includeSigned, boolean hasSignatureImage) {
        String modeLabel = switch (safeText(sigMode).toUpperCase(Locale.ROOT)) {
            case "VISUAL_QR" -> "Chữ ký hình ảnh + mã xác minh nội bộ";
            case "VISUAL" -> "Chữ ký hình ảnh";
            case "NONE" -> "Không dùng chữ ký";
            default -> "Chữ ký xác nhận";
        };
        String imageNote = hasSignatureImage ? " Ảnh chữ ký được hiển thị trực tiếp trong email." : "";
        if (!includeSigned) {
            return modeLabel + " (không đính kèm xác minh PDF)." + imageNote;
        }
        return modeLabel + " (thông tin xác minh nội bộ được kèm trong email/lưu vết hệ thống)." + imageNote;
    }

    private String buildSignatureHtml(String signatureText, String signatureInlineContentId) {
        StringBuilder sb = new StringBuilder();
        if (signatureInlineContentId != null && !signatureInlineContentId.isBlank()) {
            sb.append("""
                    <div style="margin-bottom:10px;">
                      <img src="cid:%s" alt="Chữ ký xác nhận" style="max-width:280px;max-height:110px;display:block;object-fit:contain;" />
                    </div>
                    """.formatted(escapeHtml(signatureInlineContentId)));
        }
        sb.append("""
                <div style="font-size:13px;line-height:1.6;color:#475569;">%s</div>
                """.formatted(escapeHtml(signatureText)));
        return sb.toString();
    }

    private String buildTestHtmlWrapper(String htmlBody) {
        return htmlBody.replaceFirst(
                "<body([^>]*)>",
                "<body$1><div style=\"max-width:860px;margin:0 auto 12px;background:#fff8e8;border:1px solid #f3dfae;border-radius:12px;padding:12px 14px;color:#8a5a00;font-family:Arial,Helvetica,sans-serif;font-size:13px;font-weight:700;\">[TEST] Đây là email gửi thử cho chính bạn.</div>"
        );
    }

    private String subjectLine(AdminCampaignDtos.CampaignCore core) {
        String name = safeText(core.name());
        return name.isBlank() ? "Thông báo mở chiến dịch" : "Thông báo mở chiến dịch - " + name;
    }

    private String formatInstant(Instant value) {
        return value == null ? "—" : MAIL_TIME_FORMAT.format(value);
    }

    private String safeText(Object value) {
        return value == null ? "" : String.valueOf(value).trim();
    }

    private String escapeHtml(String value) {
        String text = value == null ? "" : value;
        return text
                .replace("&", "&amp;")
                .replace("<", "&lt;")
                .replace(">", "&gt;")
                .replace("\"", "&quot;")
                .replace("'", "&#39;");
    }

    private record MailBodies(String htmlBody, String textBody) {
    }

    private byte[] decodeSignaturePng(String base64) {
        String payload = base64.contains(",") ? base64.substring(base64.indexOf(',') + 1) : base64;
        byte[] bytes = Base64.getDecoder().decode(payload.getBytes(StandardCharsets.UTF_8));
        if (bytes.length > 4_000_000) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Chữ ký quá lớn");
        }
        return bytes;
    }

    private UUID storeSignaturePng(UUID uploaderId, UUID campaignId, byte[] bytes) {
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
