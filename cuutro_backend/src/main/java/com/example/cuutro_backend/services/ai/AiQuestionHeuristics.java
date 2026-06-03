package com.example.cuutro_backend.services.ai;

import java.util.Locale;
import java.util.regex.Pattern;

/**
 * Nhận diện ý định câu hỏi để tinh chỉnh retrieval / prompt (vd. liệt kê vai trò).
 */
public final class AiQuestionHeuristics {

    private static final Pattern ROLE_CATALOG = Pattern.compile(
            "(vai\\s*tr[oò]|phan\\s*quyen|phân\\s*quyền|role|quyền\\s*hạn|"
                    + "những\\s*loại\\s*tài\\s*khoản|co\\s*nhung\\s*vai\\s*tro|"
                    + "có\\s*những\\s*vai\\s*trò|tình\\s*nguyện\\s*viên\\s*là\\s*gì)",
            Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE
    );

    private AiQuestionHeuristics() {
    }

    public static boolean isRoleCatalogQuestion(String question) {
        if (question == null || question.isBlank()) {
            return false;
        }
        return ROLE_CATALOG.matcher(question).find();
    }

    /** Từ khóa bổ sung cho hybrid search khi hỏi danh sách vai trò. */
    public static String keywordSearchHint(String question) {
        if (!isRoleCatalogQuestion(question)) {
            return question;
        }
        return question + " VOLUNTEER USER ADMIN Khách tình nguyện viên vai trò";
    }
}
