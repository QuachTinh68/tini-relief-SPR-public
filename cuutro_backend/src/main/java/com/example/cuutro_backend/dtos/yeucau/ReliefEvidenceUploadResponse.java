package com.example.cuutro_backend.dtos.yeucau;

import java.util.List;

public record ReliefEvidenceUploadResponse(
        List<FileItem> files
) {
    public record FileItem(
            String fileUrl,
            String mimeType,
            String fileName,
            Long fileSize
    ) {
    }
}
