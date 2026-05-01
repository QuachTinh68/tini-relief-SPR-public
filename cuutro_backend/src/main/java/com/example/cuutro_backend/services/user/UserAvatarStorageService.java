package com.example.cuutro_backend.services.user;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

@Service
public class UserAvatarStorageService {
    private static final Set<String> ALLOWED = Set.of("png", "jpg", "jpeg", "webp");
    private static final long MAX_FILE_SIZE = 10L * 1024 * 1024;

    @Value("${app.media.upload-root:uploads}")
    private String uploadRoot;

    public String store(UUID userId, MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Ảnh đại diện không được rỗng");
        }
        if (file.getSize() > MAX_FILE_SIZE) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Kích thước ảnh vượt quá 10MB");
        }

        String ext = extension(file.getOriginalFilename());
        if (!ALLOWED.contains(ext)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Chỉ hỗ trợ png, jpg, jpeg, webp");
        }

        String name = "avatar-" + UUID.randomUUID() + "." + ext;
        Path relative = Paths.get("avatars", userId.toString(), name);
        Path target = resolveUploadRoot().resolve(relative).normalize();
        try {
            Files.createDirectories(target.getParent());
            Files.write(target, file.getBytes());
        } catch (IOException ex) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Không thể lưu ảnh đại diện");
        }
        return "/media/" + relative.toString().replace('\\', '/');
    }

    private String extension(String original) {
        if (original == null) return "";
        String normalized = original.trim();
        int dot = normalized.lastIndexOf('.');
        if (dot < 0 || dot >= normalized.length() - 1) return "";
        return normalized.substring(dot + 1).toLowerCase(Locale.ROOT);
    }

    private Path resolveUploadRoot() {
        Path path = Paths.get(uploadRoot);
        if (!path.isAbsolute()) {
            path = Paths.get(System.getProperty("user.dir")).resolve(path);
        }
        return path.normalize().toAbsolutePath();
    }
}
