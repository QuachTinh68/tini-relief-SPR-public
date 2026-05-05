package com.example.cuutro_backend.services.reports;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDate;
import java.util.Locale;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AdminCampaignReportStorageService {
    private static final long MAX = 30L * 1024 * 1024;

    @Value("${app.media.upload-root:uploads}")
    private String uploadRoot;

    public StoredFile storePdf(UUID campaignId, MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Tệp upload bị rỗng");
        }
        if (file.getSize() > MAX) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Tệp vượt quá 30MB");
        }
        String original = sanitizeName(file.getOriginalFilename());
        String ext = extensionOf(original);
        if (!"pdf".equals(ext) && !"application/pdf".equalsIgnoreCase(String.valueOf(file.getContentType()))) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Chỉ hỗ trợ tệp PDF");
        }

        byte[] bytes;
        try {
            bytes = file.getBytes();
        } catch (IOException ex) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Không thể đọc tệp");
        }

        LocalDate today = LocalDate.now();
        String year = String.valueOf(today.getYear());
        String month = String.format(Locale.ROOT, "%02d", today.getMonthValue());
        String stored = UUID.randomUUID() + ".pdf";

        Path relative = Paths.get("campaigns", campaignId.toString(), "reports", year, month, stored);
        Path target = resolveRoot().resolve(relative).normalize();
        try {
            Files.createDirectories(target.getParent());
            Files.write(target, bytes);
        } catch (IOException ex) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Không thể lưu tệp");
        }

        String url = "/media/" + relative.toString().replace('\\', '/');
        return new StoredFile(url, "application/pdf", file.getSize(), original.isBlank() ? stored : original, "pdf", relative.toString());
    }

    private Path resolveRoot() {
        Path path = Paths.get(uploadRoot);
        if (!path.isAbsolute()) {
            path = Paths.get(System.getProperty("user.dir")).resolve(path);
        }
        return path.normalize().toAbsolutePath();
    }

    private static String sanitizeName(String name) {
        if (name == null) return "";
        String n = name.replace('\\', '/');
        int i = n.lastIndexOf('/');
        if (i >= 0 && i < n.length() - 1) n = n.substring(i + 1);
        return n.trim();
    }

    private static String extensionOf(String fileName) {
        int dot = fileName.lastIndexOf('.');
        if (dot < 0 || dot >= fileName.length() - 1) return "";
        return fileName.substring(dot + 1).toLowerCase(Locale.ROOT);
    }

    public record StoredFile(
            String fileUrl,
            String mimeType,
            long fileSize,
            String originalName,
            String fileExt,
            String storageKey
    ) {}
}

