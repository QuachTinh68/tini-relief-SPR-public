package com.example.cuutro_backend.apis.ai;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.cuutro_backend.config.AiIngestProperties;
import com.example.cuutro_backend.dtos.ai.AiChatRequest;
import com.example.cuutro_backend.dtos.ai.AiChatResponse;
import com.example.cuutro_backend.repositories.ai.AiDocumentWriteJdbcRepository;
import com.example.cuutro_backend.services.ai.AiRagService;
import com.example.cuutro_backend.services.auth.JwtService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/ai")
@CrossOrigin(origins = { "http://localhost:5173", "http://127.0.0.1:5173" })
@RequiredArgsConstructor
public class AiChatController {

    private final AiRagService aiRagService;
    private final JwtService jwtService;
    private final AiDocumentWriteJdbcRepository documentWriteRepository;
    private final AiIngestProperties ingestProperties;

    @GetMapping("/health")
    public ResponseEntity<Map<String, Object>> health() {
        int documents = documentWriteRepository.countActiveDocuments();
        int chunks = documentWriteRepository.countActiveChunks();

        Map<String, Integer> chunksByScope = new LinkedHashMap<>();
        for (Map<String, Object> row : documentWriteRepository.countActiveChunksByRoleScope()) {
            chunksByScope.put(
                    String.valueOf(row.get("role_scope")),
                    ((Number) row.get("chunk_count")).intValue()
            );
        }

        Map<String, Object> rag = new LinkedHashMap<>();
        rag.put("faqDirectory", ingestProperties.faqDirectory());
        rag.put("scopes", List.of("PUBLIC", "USER", "VOLUNTEER", "ADMIN"));
        rag.put("activeDocuments", documents);
        rag.put("activeChunks", chunks);
        rag.put("chunksByScope", chunksByScope);
        rag.put("chunksWithEmbeddingJson", documentWriteRepository.countChunksWithEmbeddingJson());
        rag.put("ready", chunks > 0);

        return ResponseEntity.ok(Map.of(
                "status", "ok",
                "endpoint", "POST /api/ai/chat",
                "bodyExample", Map.of("question", "Hệ thống có những vai trò nào?", "topK", 5),
                "rag", rag
        ));
    }

    @PostMapping("/chat")
    public ResponseEntity<AiChatResponse> chat(
            @RequestBody AiChatRequest request,
            @RequestHeader(value = "Authorization", required = false) String authorization
    ) {
        UUID userId = null;
        Set<String> roles = Set.of();

        String token = extractBearer(authorization);
        if (token != null) {
            Optional<JwtService.TokenPrincipal> principal = jwtService.tryValidateAccessToken(token);
            if (principal.isPresent()) {
                userId = principal.get().userId();
                roles = Set.of(principal.get().role());
            }
        }

        return ResponseEntity.ok(aiRagService.chat(userId, roles, request));
    }

    private String extractBearer(String authorization) {
        if (authorization == null || !authorization.startsWith("Bearer ")) {
            return null;
        }
        return authorization.substring(7).trim();
    }
}
