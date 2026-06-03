package com.example.cuutro_backend.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "gemini")
public record GeminiProperties(
        String apiKey,
        String chatModel,
        String embeddingModel,
        int embeddingDimension,
        String apiBaseUrl
) {
    public GeminiProperties {
        apiKey = apiKey == null ? "" : apiKey.strip();
        chatModel = chatModel == null || chatModel.isBlank()
                ? "gemini-2.0-flash"
                : chatModel.strip();
        embeddingModel = embeddingModel == null || embeddingModel.isBlank()
                ? "text-embedding-004"
                : embeddingModel.strip();
        apiBaseUrl = apiBaseUrl == null || apiBaseUrl.isBlank()
                ? "https://generativelanguage.googleapis.com/v1beta"
                : apiBaseUrl.strip();
        if (embeddingDimension <= 0) {
            embeddingDimension = 768;
        }
    }

    public boolean isConfigured() {
        return !apiKey.isBlank();
    }
}
