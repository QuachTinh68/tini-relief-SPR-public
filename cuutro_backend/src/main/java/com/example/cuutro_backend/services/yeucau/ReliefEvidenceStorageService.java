package com.example.cuutro_backend.services.yeucau;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDate;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import com.example.cuutro_backend.dtos.yeucau.ReliefEvidenceUploadResponse;

@Service
public class ReliefEvidenceStorageService {
    private static final Set<String> IMAGE_EXTENSIONS = Set.of("png", "jpg", "jpeg", "gif", "webp", "bmp", "svg");
    private static final long MAX_FILE_SIZE = 30L * 1024 * 1024;

    @Value("${app.media.upload-root:uploads}")
    private String uploadRoot;

    public ReliefEvidenceUploadResponse store(String kind, List<MultipartFile> files) {
        String normalizedKind = normalizeKind(kind);
        if (files == null || files.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Chưa có tệp để upload");
        }
        List<ReliefEvidenceUploadResponse.FileItem> uploaded = new ArrayList<>();
        for (MultipartFile file : files) {
            uploaded.add(storeOne(normalizedKind, file));
        }
        return new ReliefEvidenceUploadResponse(uploaded);
    }

    private ReliefEvidenceUploadResponse.FileItem storeOne(String kind, MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Tệp upload bị rỗng");
        }
        if (file.getSize() > MAX_FILE_SIZE) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Kích thước tệp vượt quá 30MB");
        }

        String originalName = sanitizeOriginalName(file.getOriginalFilename());
        String ext = extensionOf(originalName);
        byte[] bytes;
        try {
            bytes = file.getBytes();
        } catch (IOException ex) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Không thể đọc dữ liệu tệp upload");
        }
        if ("image".equals(kind) && !isValidImagePayload(file.getContentType(), ext, bytes)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Tệp không phải ảnh hợp lệ hoặc nội dung bị lỗi");
        }

        LocalDate today = LocalDate.now();
        String year = String.valueOf(today.getYear());
        String month = String.format(Locale.ROOT, "%02d", today.getMonthValue());
        String storedName = UUID.randomUUID() + (ext.isBlank() ? "" : "." + ext);

        Path relative = Paths.get("requests", kind, year, month, storedName);
        Path target = resolveUploadRoot().resolve(relative).normalize();
        try {
            Files.createDirectories(target.getParent());
            Files.write(target, bytes);
        } catch (IOException ex) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Không thể lưu tệp upload");
        }

        String mimeType = detectMime(file.getContentType(), target);
        String fileUrl = "/media/" + relative.toString().replace('\\', '/');
        String fileName = originalName.isBlank() ? storedName : originalName;
        return new ReliefEvidenceUploadResponse.FileItem(fileUrl, mimeType, fileName, file.getSize());
    }

    private String normalizeKind(String kind) {
        String value = String.valueOf(kind == null ? "" : kind).trim().toLowerCase(Locale.ROOT);
        if ("image".equals(value)) return "image";
        if ("doc".equals(value) || "document".equals(value)) return "doc";
        throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Loại upload không hợp lệ (kind=image|doc)");
    }

    private String sanitizeOriginalName(String value) {
        if (value == null) return "";
        String normalized = value.replace('\\', '/');
        int idx = normalized.lastIndexOf('/');
        if (idx >= 0 && idx < normalized.length() - 1) {
            normalized = normalized.substring(idx + 1);
        }
        return normalized.trim();
    }

    private String extensionOf(String fileName) {
        int dot = fileName.lastIndexOf('.');
        if (dot < 0 || dot >= fileName.length() - 1) return "";
        return fileName.substring(dot + 1).toLowerCase(Locale.ROOT);
    }

    private boolean isImageFile(String mimeType, String ext) {
        if (mimeType != null && mimeType.toLowerCase(Locale.ROOT).startsWith("image/")) return true;
        return IMAGE_EXTENSIONS.contains(ext);
    }

    private boolean isValidImagePayload(String mimeType, String ext, byte[] bytes) {
        if (!isImageFile(mimeType, ext)) return false;
        if (bytes == null || bytes.length < 4) return false;
        if (looksLikeHtml(bytes)) return false;
        if (isJpeg(bytes) || isPng(bytes) || isGif(bytes) || isWebp(bytes) || isBmp(bytes)) return true;
        if ("svg".equals(ext) || String.valueOf(mimeType == null ? "" : mimeType).toLowerCase(Locale.ROOT).contains("svg")) {
            return isSvg(bytes);
        }
        return false;
    }

    private boolean looksLikeHtml(byte[] bytes) {
        int len = Math.min(bytes.length, 256);
        String head = new String(bytes, 0, len, StandardCharsets.UTF_8).trim().toLowerCase(Locale.ROOT);
        return head.startsWith("<!doctype html") || head.startsWith("<html") || head.contains("<script type=\"module\"");
    }

    private boolean isJpeg(byte[] bytes) {
        return bytes.length >= 3
                && (bytes[0] & 0xFF) == 0xFF
                && (bytes[1] & 0xFF) == 0xD8
                && (bytes[2] & 0xFF) == 0xFF;
    }

    private boolean isPng(byte[] bytes) {
        return bytes.length >= 8
                && (bytes[0] & 0xFF) == 0x89
                && bytes[1] == 0x50
                && bytes[2] == 0x4E
                && bytes[3] == 0x47
                && bytes[4] == 0x0D
                && bytes[5] == 0x0A
                && bytes[6] == 0x1A
                && bytes[7] == 0x0A;
    }

    private boolean isGif(byte[] bytes) {
        return bytes.length >= 6
                && bytes[0] == 0x47
                && bytes[1] == 0x49
                && bytes[2] == 0x46
                && bytes[3] == 0x38
                && (bytes[4] == 0x37 || bytes[4] == 0x39)
                && bytes[5] == 0x61;
    }

    private boolean isWebp(byte[] bytes) {
        return bytes.length >= 12
                && bytes[0] == 0x52
                && bytes[1] == 0x49
                && bytes[2] == 0x46
                && bytes[3] == 0x46
                && bytes[8] == 0x57
                && bytes[9] == 0x45
                && bytes[10] == 0x42
                && bytes[11] == 0x50;
    }

    private boolean isBmp(byte[] bytes) {
        return bytes.length >= 2
                && bytes[0] == 0x42
                && bytes[1] == 0x4D;
    }

    private boolean isSvg(byte[] bytes) {
        int len = Math.min(bytes.length, 1024);
        String head = new String(bytes, 0, len, StandardCharsets.UTF_8).trim().toLowerCase(Locale.ROOT);
        return head.startsWith("<svg") || head.contains("<svg");
    }

    private String detectMime(String rawMime, Path target) {
        String value = String.valueOf(rawMime == null ? "" : rawMime).trim();
        if (!value.isEmpty()) return value;
        try {
            String probed = Files.probeContentType(target);
            return probed == null ? "" : probed;
        } catch (IOException ex) {
            return "";
        }
    }

    private Path resolveUploadRoot() {
        Path path = Paths.get(uploadRoot);
        if (!path.isAbsolute()) {
            path = Paths.get(System.getProperty("user.dir")).resolve(path);
        }
        return path.normalize().toAbsolutePath();
    }
}
