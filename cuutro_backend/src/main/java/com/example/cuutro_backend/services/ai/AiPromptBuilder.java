package com.example.cuutro_backend.services.ai;

import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.stereotype.Component;

import com.example.cuutro_backend.dtos.ai.AiRetrievedChunk;

@Component
public class AiPromptBuilder {

    public String buildRagPrompt(String question, Set<String> userRoles, List<AiRetrievedChunk> chunks) {
        StringBuilder context = new StringBuilder();

        for (int i = 0; i < chunks.size(); i++) {
            AiRetrievedChunk c = chunks.get(i);
            context.append("\n[NGUỒN ")
                    .append(i + 1)
                    .append("]\n")
                    .append("Tài liệu: ").append(c.title()).append("\n")
                    .append("Phạm vi: ").append(nullToDash(c.roleScope())).append("\n")
                    .append("Module: ").append(nullToDash(c.module())).append("\n")
                    .append("Nội dung:\n")
                    .append(c.content())
                    .append("\n");
        }

        String roleHint = userRoles == null || userRoles.isEmpty()
                ? "Khách (chỉ tài liệu PUBLIC)"
                : userRoles.stream().collect(Collectors.joining(", "));

        return """
                Bạn là trợ lý AI của hệ thống TiNi Relief (cứu trợ, chiến dịch, đóng góp).

                Người hỏi hiện tại: %s

                Nhiệm vụ:
                - Trả lời bằng tiếng Việt, rõ ràng, ngắn gọn.
                - Định dạng: dùng danh sách đánh số (1. 2. 3.) hoặc gạch đầu dòng (-) khi cần; có thể in đậm cụm quan trọng bằng **như thế này**.
                  Không dùng tiêu đề Markdown (#), code block (```), hoặc ký hiệu * đơn lẻ không đóng cặp.
                - Chỉ dùng thông tin trong NGỮ CẢNH; không bịa quy trình, trạng thái, API, số liệu.
                - Nếu ngữ cảnh không đủ: "Em chưa tìm thấy thông tin này trong dữ liệu hệ thống."
                - Câu hỏi về trạng thái (vd. FIELD_VERIFYING, FUNDRAISING_OPEN): giải thích ý nghĩa, ai xử lý, bước tiếp theo.
                - Câu hỏi thao tác: trả lời theo bước 1, 2, 3...
                - "Không hướng dẫn thao tác ADMIN" nghĩa là không liệt kê bước chi tiết khu vực /admin cho khách/USER;
                  vẫn phải nêu đủ các vai trò nếu ngữ cảnh có: Khách (chưa đăng nhập), USER, VOLUNTEER (tình nguyện viên), ADMIN.
                - Câu hỏi về vai trò / phân quyền: liệt kê đủ mọi vai trò có trong ngữ cảnh, không bỏ sót VOLUNTEER.
                - Không lộ thông tin nhạy cảm (CCCD, mật khẩu, API key).
                - Nếu nguồn mâu thuẫn, ưu tiên nguồn có phạm vi (role_scope) phù hợp người hỏi.

                NGỮ CẢNH:
                %s

                CÂU HỎI:
                %s

                CÂU TRẢ LỜI:
                """.formatted(roleHint, context, question);
    }

    /** Giữ tương thích nội bộ cũ. */
    public String buildRagPrompt(String question, List<AiRetrievedChunk> chunks) {
        return buildRagPrompt(question, Set.of(), chunks);
    }

    private static String nullToDash(String value) {
        return value == null || value.isBlank() ? "-" : value;
    }
}
