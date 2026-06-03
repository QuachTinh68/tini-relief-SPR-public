package com.example.cuutro_backend.services.ai;

import java.util.List;
import java.util.Locale;
import java.util.regex.Pattern;

import com.example.cuutro_backend.dtos.ai.AiRetrievedChunk;

/**
 * Ngưỡng similarity động theo gợi ý updateAI.txt.
 */
public final class AiRetrievalThreshold {

    private static final double DEFAULT_MIN = 0.35;
    private static final double SHORT_QUESTION_MIN = 0.28;
    private static final double STATUS_QUESTION_MIN = 0.25;
    private static final double HARD_REJECT_TOP1 = 0.22;

    private static final Pattern STATUS_OR_API = Pattern.compile(
            "[A-Z]{2,}_[A-Z0-9_]+|/api/"
    );

    private AiRetrievalThreshold() {
    }

    public static double resolveMinSimilarity(String question) {
        if (question == null || question.isBlank()) {
            return DEFAULT_MIN;
        }
        if (STATUS_OR_API.matcher(question).find()) {
            return STATUS_QUESTION_MIN;
        }
        if (question.trim().length() < 25) {
            return SHORT_QUESTION_MIN;
        }
        return DEFAULT_MIN;
    }

    public static List<AiRetrievedChunk> filterByThreshold(String question, List<AiRetrievedChunk> chunks) {
        if (chunks == null || chunks.isEmpty()) {
            return List.of();
        }
        double min = resolveMinSimilarity(question);
        double top1 = chunks.stream()
                .map(c -> c.similarity() == null ? 0.0 : c.similarity())
                .max(Double::compare)
                .orElse(0.0);

        if (top1 < HARD_REJECT_TOP1) {
            return List.of();
        }

        if (chunks.size() < 2 && top1 < min) {
            min = Math.max(STATUS_QUESTION_MIN, top1 - 0.02);
        }

        final double threshold = min;
        return chunks.stream()
                .filter(c -> c.similarity() == null || c.similarity() >= threshold)
                .toList();
    }
}
