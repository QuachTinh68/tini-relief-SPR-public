package com.example.cuutro_backend.services.chiendich;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import com.example.cuutro_backend.constants.Roles;
import com.example.cuutro_backend.dtos.admin.campaigns.AdminCampaignEvidenceDtos;
import com.example.cuutro_backend.repositories.AdminCampaignEvidenceJdbcRepository;
import com.example.cuutro_backend.repositories.AdminCampaignJdbcRepository;
import com.example.cuutro_backend.services.auth.JwtService;
import com.example.cuutro_backend.services.volunteer.VolunteerCampaignCloseoutAuthorizationService;
import com.example.cuutro_backend.utils.SecurityHeaderUtil;
import com.fasterxml.jackson.databind.ObjectMapper;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AdminCampaignEvidenceService {
    private final AdminCampaignEvidenceJdbcRepository evidenceJdbcRepository;
    private final AdminCampaignJdbcRepository adminCampaignJdbcRepository;
    private final JwtService jwtService;
    private final ObjectMapper objectMapper;
    private final VolunteerCampaignCloseoutAuthorizationService volunteerCampaignCloseoutAuthorizationService;

    @Value("${app.media.upload-root:uploads}")
    private String uploadRoot;

    public AdminCampaignEvidenceDtos.EvidenceListResponse list(UUID campaignId, String authorizationHeader) {
        requireAdmin(authorizationHeader);
        return evidenceList(campaignId);
    }

    public AdminCampaignEvidenceDtos.EvidenceListResponse listForVolunteerDelegate(UUID campaignId, UUID volunteerUserId) {
        volunteerCampaignCloseoutAuthorizationService.assertVolunteerCanManageCloseout(volunteerUserId, campaignId);
        return evidenceList(campaignId);
    }

    private AdminCampaignEvidenceDtos.EvidenceListResponse evidenceList(UUID campaignId) {
        return new AdminCampaignEvidenceDtos.EvidenceListResponse(evidenceJdbcRepository.listEvidence(campaignId));
    }

    @Transactional
    public AdminCampaignEvidenceDtos.EvidenceListResponse upload(UUID campaignId, MultipartFile[] files, String authorizationHeader) {
        JwtService.TokenPrincipal admin = requireAdmin(authorizationHeader);
        uploadEvidenceFiles(campaignId, files, admin.userId());
        return evidenceList(campaignId);
    }

    @Transactional
    public AdminCampaignEvidenceDtos.EvidenceListResponse uploadForVolunteerDelegate(
            UUID campaignId,
            MultipartFile[] files,
            UUID volunteerUserId
    ) {
        volunteerCampaignCloseoutAuthorizationService.assertVolunteerCanManageCloseout(volunteerUserId, campaignId);
        uploadEvidenceFiles(campaignId, files, volunteerUserId);
        return evidenceList(campaignId);
    }

    private void uploadEvidenceFiles(UUID campaignId, MultipartFile[] files, UUID uploadedByUserId) {
        if (adminCampaignJdbcRepository.findCampaignCore(campaignId).isEmpty()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy chiến dịch");
        }
        if (files == null || files.length == 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Vui lòng chọn tệp");
        }

        for (MultipartFile file : files) {
            if (file == null || file.isEmpty()) continue;
            String ct = file.getContentType() == null ? "" : file.getContentType().toLowerCase(Locale.ROOT);
            boolean ok = ct.startsWith("image/") || ct.startsWith("video/");
            if (!ok) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Chỉ hỗ trợ ảnh hoặc video");

            String ext = guessExt(file.getOriginalFilename(), ct);
            UUID attachmentId = UUID.randomUUID();
            String safeName = "ev-" + attachmentId + "." + ext;
            Path relative = Paths.get("campaigns", campaignId.toString(), "evidence", safeName);
            Path target = resolveUploadRoot().resolve(relative).normalize();
            byte[] bytes;
            try {
                Files.createDirectories(target.getParent());
                bytes = file.getBytes();
                Files.write(target, bytes);
            } catch (Exception ex) {
                throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Không lưu được tệp bằng chứng");
            }

            String url = "/media/" + relative.toString().replace('\\', '/');
            Map<String, Object> meta = new HashMap<>();
            meta.put("category", ct.startsWith("video/") ? "Hiện trường" : "Bàn giao");
            meta.put("note", ct.startsWith("video/") ? "Video bằng chứng hậu chiến dịch" : "Ảnh bằng chứng hậu chiến dịch");
            meta.put("inReportPdf", Boolean.TRUE);
            meta.put("featured", Boolean.FALSE);
            meta.put("mediaType", ct.startsWith("video/") ? "video" : "image");
            String metaJson;
            try {
                metaJson = objectMapper.writeValueAsString(meta);
            } catch (Exception ex) {
                metaJson = "{}";
            }

            String originalName = file.getOriginalFilename() == null ? safeName : file.getOriginalFilename();
            evidenceJdbcRepository.insertEvidenceAttachment(
                    attachmentId,
                    uploadedByUserId,
                    url,
                    ct,
                    bytes.length,
                    originalName,
                    ext,
                    relative.toString().replace('\\', '/'),
                    false,
                    metaJson
            );
            evidenceJdbcRepository.linkEvidenceToCampaign(campaignId, attachmentId);
        }
    }

    @Transactional
    public void patchForVolunteerDelegate(UUID campaignId, UUID evidenceId, AdminCampaignEvidenceDtos.EvidencePatchRequest req, UUID volunteerUserId) {
        volunteerCampaignCloseoutAuthorizationService.assertVolunteerCanManageCloseout(volunteerUserId, campaignId);
        patchEvidence(campaignId, evidenceId, req);
    }

    @Transactional
    public void patch(UUID campaignId, UUID evidenceId, AdminCampaignEvidenceDtos.EvidencePatchRequest req, String authorizationHeader) {
        requireAdmin(authorizationHeader);
        patchEvidence(campaignId, evidenceId, req);
    }

    private void patchEvidence(UUID campaignId, UUID evidenceId, AdminCampaignEvidenceDtos.EvidencePatchRequest req) {
        if (req == null) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Thiếu body");

        Map<String, Object> meta = new HashMap<>();
        if (req.category() != null) meta.put("category", req.category());
        if (req.note() != null) meta.put("note", req.note());
        if (req.inReportPdf() != null) meta.put("inReportPdf", req.inReportPdf());
        if (req.featured() != null) meta.put("featured", req.featured());

        if (Boolean.TRUE.equals(req.featured())) {
            evidenceJdbcRepository.clearFeaturedForCampaign(campaignId);
        }

        String metaJson = null;
        if (!meta.isEmpty()) {
            try {
                // merge is done on DB side by replacing meta_json; keep simple: overwrite keys only by merging at JSON level would be more complex.
                // Here we write only provided keys; DB update uses coalesce(meta_json) replacement, so we must include full merged JSON.
                // So first read current, then merge.
                var current = evidenceJdbcRepository.listEvidence(campaignId).stream()
                        .filter(x -> evidenceId.equals(x.id()))
                        .findFirst()
                        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy bằng chứng"));
                Map<String, Object> merged = new HashMap<>();
                merged.put("category", current.category());
                merged.put("note", current.note());
                merged.put("inReportPdf", current.inReportPdf());
                merged.put("featured", current.featured());
                merged.putAll(meta);
                metaJson = objectMapper.writeValueAsString(merged);
            } catch (ResponseStatusException ex) {
                throw ex;
            } catch (Exception ex) {
                metaJson = null;
            }
        }

        int n = evidenceJdbcRepository.patchEvidence(evidenceId, req.isPublic(), metaJson);
        if (n == 0) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không cập nhật được bằng chứng");
    }

    @Transactional
    public void deleteForVolunteerDelegate(UUID campaignId, UUID evidenceId, UUID volunteerUserId) {
        volunteerCampaignCloseoutAuthorizationService.assertVolunteerCanManageCloseout(volunteerUserId, campaignId);
        deleteEvidence(campaignId, evidenceId);
    }

    @Transactional
    public void delete(UUID campaignId, UUID evidenceId, String authorizationHeader) {
        requireAdmin(authorizationHeader);
        deleteEvidence(campaignId, evidenceId);
    }

    private void deleteEvidence(UUID campaignId, UUID evidenceId) {
        int n = evidenceJdbcRepository.deleteEvidence(campaignId, evidenceId);
        if (n == 0) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không xóa được bằng chứng");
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

    private Path resolveUploadRoot() {
        Path root = Paths.get(uploadRoot);
        if (root.isAbsolute()) return root;
        return Paths.get("").toAbsolutePath().resolve(root).normalize();
    }

    private static String guessExt(String originalName, String contentType) {
        String original = originalName == null ? "" : originalName.toLowerCase(Locale.ROOT);
        if (original.endsWith(".jpg") || original.endsWith(".jpeg")) return "jpg";
        if (original.endsWith(".png")) return "png";
        if (original.endsWith(".webp")) return "webp";
        if (original.endsWith(".gif")) return "gif";
        if (original.endsWith(".mp4")) return "mp4";
        if (original.endsWith(".webm")) return "webm";
        if (original.endsWith(".mov")) return "mov";
        if (contentType != null && contentType.startsWith("video/")) return "mp4";
        return "png";
    }
}

