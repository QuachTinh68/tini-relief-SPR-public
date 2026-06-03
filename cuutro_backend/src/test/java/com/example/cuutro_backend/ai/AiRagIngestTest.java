package com.example.cuutro_backend.ai;

import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.Disabled;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

import com.example.cuutro_backend.dtos.ai.AiIngestDtos.IngestAllSummaryResponse;
import com.example.cuutro_backend.services.ai.AiIngestService;

@SpringBootTest
@ActiveProfiles("local")
class AiRagIngestTest {

    @Autowired
    private AiIngestService aiIngestService;

    /** Chạy thủ công: mvn test -Dtest=AiRagIngestTest */
    @Test
    @Disabled("Gọi Gemini API — chỉ chạy khi cần nạp lại FAQ")
    void ingestAllKnowledgeBase() {
        IngestAllSummaryResponse summary = aiIngestService.ingestAllKnowledgeBase();
        System.out.println("=== AI RAG INGEST ALL ===");
        System.out.println("directory=" + summary.knowledgeBaseDirectory());
        System.out.println("totalFiles=" + summary.totalFilesProcessed());
        System.out.println("totalChunksIngested=" + summary.totalChunksIngested());
        System.out.println("totalChunksInDb=" + summary.totalChunksInDb());
        summary.scopes().forEach(scope -> {
            System.out.println(" scope " + scope.roleScope() + ": files=" + scope.filesProcessed()
                    + " chunks=" + scope.chunksIngested());
        });

        assertTrue(summary.totalChunksInDb() > 0, "FAQ ingest phải tạo ít nhất 1 chunk");
        assertTrue(summary.scopes().size() >= 4, "Phải ingest đủ 4 phạm vi role");
    }
}
