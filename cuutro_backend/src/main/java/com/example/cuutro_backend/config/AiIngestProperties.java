package com.example.cuutro_backend.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "app.ai")
public record AiIngestProperties(
        String faqDirectory,
        int chunkMaxChars,
        int embedRetryAttempts,
        long embedRetryDelayMs
) {
    public AiIngestProperties {
        faqDirectory = faqDirectory == null || faqDirectory.isBlank()
                ? "doc/faq"
                : faqDirectory.strip();
        if (chunkMaxChars <= 0) {
            chunkMaxChars = 1200;
        }
        if (embedRetryAttempts <= 0) {
            embedRetryAttempts = 3;
        }
        if (embedRetryDelayMs <= 0) {
            embedRetryDelayMs = 2000L;
        }
    }
}
