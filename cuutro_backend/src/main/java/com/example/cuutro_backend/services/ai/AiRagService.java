package com.example.cuutro_backend.services.ai;

import java.util.List;
import java.util.Set;
import java.util.UUID;

import org.springframework.stereotype.Service;

import com.example.cuutro_backend.dtos.ai.AiChatRequest;
import com.example.cuutro_backend.dtos.ai.AiChatResponse;
import com.example.cuutro_backend.dtos.ai.AiRetrievedChunk;
import com.example.cuutro_backend.dtos.ai.AiSourceDto;
import com.example.cuutro_backend.repositories.ai.AiChatLogJdbcRepository;
import com.example.cuutro_backend.repositories.ai.AiDocumentChunkJdbcRepository;

@Service
public class AiRagService {

    private final GeminiClient geminiClient;
    private final AiPromptBuilder promptBuilder;
    private final AiAccessScopeService accessScopeService;
    private final AiDocumentChunkJdbcRepository chunkRepository;
    private final AiChatLogJdbcRepository chatLogRepository;

    public AiRagService(
            GeminiClient geminiClient,
            AiPromptBuilder promptBuilder,
            AiAccessScopeService accessScopeService,
            AiDocumentChunkJdbcRepository chunkRepository,
            AiChatLogJdbcRepository chatLogRepository
    ) {
        this.geminiClient = geminiClient;
        this.promptBuilder = promptBuilder;
        this.accessScopeService = accessScopeService;
        this.chunkRepository = chunkRepository;
        this.chatLogRepository = chatLogRepository;
    }

    public AiChatResponse chat(UUID userId, Set<String> roles, AiChatRequest request) {
        long started = System.currentTimeMillis();
        String question = normalizeQuestion(request.question());
        int topK = request.topK() == null ? 5 : Math.min(Math.max(request.topK(), 1), 10);
        boolean roleCatalogQuestion = AiQuestionHeuristics.isRoleCatalogQuestion(question);
        if (roleCatalogQuestion) {
            topK = Math.max(topK, 8);
        }
        String module = normalizeModule(request.module());

        try {
            List<String> allowedScopes = accessScopeService.allowedScopes(roles);

            List<Double> queryEmbedding = geminiClient.embedText(question);
            String queryVector = geminiClient.toPgVectorLiteral(queryEmbedding);

            int fetchK = roleCatalogQuestion ? 20 : Math.min(topK * 3, 15);
            List<AiRetrievedChunk> vectorHits = chunkRepository.searchSimilar(
                    queryVector,
                    allowedScopes,
                    module,
                    fetchK
            );
            List<AiRetrievedChunk> keywordHits = chunkRepository.searchByKeyword(
                    AiQuestionHeuristics.keywordSearchHint(question),
                    allowedScopes,
                    module,
                    fetchK
            );

            List<AiRetrievedChunk> merged = AiChunkMergeUtil.merge(vectorHits, keywordHits);
            List<AiRetrievedChunk> reranked = AiRetrievalReranker.rerank(question, merged, fetchK);
            List<AiRetrievedChunk> chunks = AiRetrievalThreshold.filterByThreshold(question, reranked)
                    .stream()
                    .limit(topK)
                    .toList();

            String answer;
            if (chunks.isEmpty()) {
                answer = "Em chưa tìm thấy thông tin này trong dữ liệu hệ thống.";
                if (roles == null || roles.isEmpty()) {
                    answer += " Bạn có thể đăng nhập để xem thêm hướng dẫn theo vai trò USER/VOLUNTEER/ADMIN.";
                }
            } else {
                String prompt = promptBuilder.buildRagPrompt(question, roles, chunks);
                answer = geminiClient.generateAnswer(prompt);
            }

            long latency = System.currentTimeMillis() - started;

            chatLogRepository.save(
                    userId,
                    question,
                    answer,
                    geminiClient.chatModel(),
                    geminiClient.embeddingModel(),
                    chunks,
                    latency,
                    null
            );

            List<AiSourceDto> sources = chunks.stream()
                    .map(c -> new AiSourceDto(
                            c.documentId(),
                            c.chunkId(),
                            c.title(),
                            c.sourceType(),
                            c.module(),
                            c.roleScope(),
                            c.chunkIndex(),
                            c.heading(),
                            c.similarity()
                    ))
                    .toList();

            return new AiChatResponse(answer, sources, geminiClient.chatModel(), latency);
        } catch (Exception ex) {
            long latency = System.currentTimeMillis() - started;
            chatLogRepository.save(
                    userId,
                    question,
                    null,
                    geminiClient.chatModel(),
                    geminiClient.embeddingModel(),
                    List.of(),
                    latency,
                    ex.getMessage()
            );
            throw ex;
        }
    }

    private String normalizeQuestion(String question) {
        if (question == null || question.isBlank()) {
            throw new IllegalArgumentException("Câu hỏi không được để trống.");
        }
        String normalized = question.trim();
        if (normalized.length() > 2000) {
            throw new IllegalArgumentException("Câu hỏi quá dài.");
        }
        return normalized;
    }

    private String normalizeModule(String module) {
        if (module == null || module.isBlank()) {
            return null;
        }
        return module.trim();
    }
}
