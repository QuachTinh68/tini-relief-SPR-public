package com.example.cuutro_backend.dtos.ai;

public record AiChatRequest(
        String question,
        Integer topK,
        String module
) {}
