package com.example.cuutro_backend.apis.ai;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.cuutro_backend.dtos.ai.AiIngestDtos.IngestAllSummaryResponse;
import com.example.cuutro_backend.dtos.ai.AiIngestDtos.IngestFolderRequest;
import com.example.cuutro_backend.dtos.ai.AiIngestDtos.IngestSummaryResponse;
import com.example.cuutro_backend.services.ai.AiIngestService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/admin/ai")
@RequiredArgsConstructor
public class AdminAiIngestController {

    private final AiIngestService aiIngestService;

    /**
     * Nạp toàn bộ kho tài liệu: doc/faq/public, user, volunteer, admin
     * (mỗi thư mục gán đúng role_scope).
     */
    @PostMapping("/ingest/default")
    public ResponseEntity<IngestAllSummaryResponse> ingestDefault() {
        return ResponseEntity.ok(aiIngestService.ingestAllKnowledgeBase());
    }

    /** Ingest thư mục tùy chọn (relative to thư mục chạy backend). */
    @PostMapping("/ingest/folder")
    public ResponseEntity<IngestSummaryResponse> ingestFolder(@RequestBody(required = false) IngestFolderRequest request) {
        IngestFolderRequest req = request == null ? new IngestFolderRequest(null, "FAQ", "PUBLIC", "GENERAL") : request;
        return ResponseEntity.ok(aiIngestService.ingestFolder(req));
    }
}
