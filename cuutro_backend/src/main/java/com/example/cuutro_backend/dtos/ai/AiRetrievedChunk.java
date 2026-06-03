package com.example.cuutro_backend.dtos.ai;

import java.util.Map;
import java.util.UUID;

public record AiRetrievedChunk(
        UUID chunkId,
        UUID documentId,
        String title,
        String sourceType,
        String module,
        String roleScope,
        Integer chunkIndex,
        String heading,
        String content,
        Map<String, Object> metadata,
        Double similarity
) {}
