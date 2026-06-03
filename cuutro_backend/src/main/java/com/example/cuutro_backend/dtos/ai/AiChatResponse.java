package com.example.cuutro_backend.dtos.ai;

import java.util.List;

public record AiChatResponse(
        String answer,
        List<AiSourceDto> sources,
        String model,
        Long latencyMs
) {}
