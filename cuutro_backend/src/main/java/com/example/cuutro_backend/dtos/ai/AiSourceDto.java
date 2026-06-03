package com.example.cuutro_backend.dtos.ai;

import java.util.UUID;

public record AiSourceDto(
        UUID documentId,
        UUID chunkId,
        String title,
        String sourceType,
        String module,
        String roleScope,
        Integer chunkIndex,
        String heading,
        Double similarity
) {}
