package com.example.cuutro_backend.ai;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.Test;

import com.example.cuutro_backend.services.ai.AiQuestionHeuristics;

class AiQuestionHeuristicsTest {

    @Test
    void detectsRoleCatalogQuestion() {
        assertTrue(AiQuestionHeuristics.isRoleCatalogQuestion("Hệ thống có những vai trò nào?"));
        assertTrue(AiQuestionHeuristics.isRoleCatalogQuestion("phan quyen he thong"));
        assertFalse(AiQuestionHeuristics.isRoleCatalogQuestion("Cách tạo yêu cầu cứu trợ?"));
    }

    @Test
    void keywordHintAddsVolunteerTokens() {
        String hint = AiQuestionHeuristics.keywordSearchHint("Hệ thống có những vai trò nào?");
        assertTrue(hint.contains("VOLUNTEER"));
    }
}
