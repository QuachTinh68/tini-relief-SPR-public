package com.example.cuutro_backend.services.ai;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.regex.Pattern;

import com.example.cuutro_backend.dtos.ai.AiRetrievedChunk;

/**
 * Rerank kết quả vector + keyword bonus theo gợi ý updateAI.txt.
 */
public final class AiRetrievalReranker {

    private static final Pattern STATUS_TOKEN = Pattern.compile(
            "[A-Z][A-Z0-9_]{2,}"
    );
    private static final Pattern API_PATH = Pattern.compile("/api/[a-z0-9/_-]+");

    private AiRetrievalReranker() {
    }

    public static List<AiRetrievedChunk> rerank(
            String question,
            List<AiRetrievedChunk> chunks,
            int limit
    ) {
        if (chunks == null || chunks.isEmpty()) {
            return List.of();
        }
        String q = question == null ? "" : question.toLowerCase(Locale.ROOT);
        Set<String> statusTokens = extractStatusTokens(question);

        List<Scored> scored = new ArrayList<>();
        boolean roleCatalog = AiQuestionHeuristics.isRoleCatalogQuestion(question);

        for (AiRetrievedChunk chunk : chunks) {
            double base = chunk.similarity() == null ? 0.0 : chunk.similarity();
            double keywordBonus = keywordBonus(q, statusTokens, chunk);
            double roleBonus = roleCatalog ? roleCatalogBonus(chunk) : 0.0;
            double finalScore = base + keywordBonus + roleBonus;
            scored.add(new Scored(chunk, finalScore));
        }

        return scored.stream()
                .sorted(Comparator.comparingDouble(Scored::score).reversed())
                .limit(Math.max(1, limit))
                .map(s -> new AiRetrievedChunk(
                        s.chunk().chunkId(),
                        s.chunk().documentId(),
                        s.chunk().title(),
                        s.chunk().sourceType(),
                        s.chunk().module(),
                        s.chunk().roleScope(),
                        s.chunk().chunkIndex(),
                        s.chunk().heading(),
                        s.chunk().content(),
                        s.chunk().metadata(),
                        s.score()
                ))
                .toList();
    }

    private static double keywordBonus(String questionLower, Set<String> statusTokens, AiRetrievedChunk chunk) {
        double bonus = 0.0;
        String haystack = (
                nullToEmpty(chunk.title()) + " "
                        + nullToEmpty(chunk.heading()) + " "
                        + nullToEmpty(chunk.content()) + " "
                        + nullToEmpty(chunk.module())
        ).toLowerCase(Locale.ROOT);

        for (String token : statusTokens) {
            if (haystack.contains(token.toLowerCase(Locale.ROOT))) {
                bonus += 0.12;
            }
        }

        var apiMatcher = API_PATH.matcher(questionLower);
        while (apiMatcher.find()) {
            String path = apiMatcher.group();
            if (haystack.contains(path)) {
                bonus += 0.15;
            }
        }

        String[] words = questionLower.split("\\s+");
        int hits = 0;
        for (String word : words) {
            if (word.length() >= 4 && haystack.contains(word)) {
                hits++;
            }
        }
        bonus += Math.min(0.1, hits * 0.02);
        return bonus;
    }

    private static Set<String> extractStatusTokens(String question) {
        if (question == null || question.isBlank()) {
            return Set.of();
        }
        var matcher = STATUS_TOKEN.matcher(question);
        Set<String> tokens = new java.util.LinkedHashSet<>();
        while (matcher.find()) {
            tokens.add(matcher.group());
        }
        return tokens;
    }

    private static String nullToEmpty(String value) {
        return value == null ? "" : value;
    }

    private static double roleCatalogBonus(AiRetrievedChunk chunk) {
        double bonus = 0.0;
        String title = nullToEmpty(chunk.title()).toLowerCase(Locale.ROOT);
        String heading = nullToEmpty(chunk.heading()).toLowerCase(Locale.ROOT);
        String content = nullToEmpty(chunk.content()).toLowerCase(Locale.ROOT);
        String haystack = title + " " + heading + " " + content;

        if (title.contains("vai trò") || heading.contains("vai trò")) {
            bonus += 0.2;
        }
        if (haystack.contains("volunteer") || haystack.contains("tình nguyện viên")) {
            bonus += 0.12;
        }
        if (haystack.contains("## người dùng") || haystack.contains("(user)")) {
            bonus += 0.06;
        }
        if (haystack.contains("(admin)") || haystack.contains("quản trị viên")) {
            bonus += 0.06;
        }
        if (haystack.contains("khách") && haystack.contains("đăng nhập")) {
            bonus += 0.06;
        }
        return bonus;
    }

    private record Scored(AiRetrievedChunk chunk, double score) {}
}
