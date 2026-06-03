package com.example.cuutro_backend.repositories.ai;

import java.util.UUID;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import com.fasterxml.jackson.databind.ObjectMapper;

@Repository
public class AiChatLogJdbcRepository {

    private final JdbcTemplate jdbcTemplate;
    private final ObjectMapper objectMapper;

    public AiChatLogJdbcRepository(JdbcTemplate jdbcTemplate, ObjectMapper objectMapper) {
        this.jdbcTemplate = jdbcTemplate;
        this.objectMapper = objectMapper;
    }

    public void save(
            UUID userId,
            String question,
            String answer,
            String modelName,
            String embeddingModel,
            Object retrievedChunks,
            long latencyMs,
            String errorMessage
    ) {
        try {
            String chunksJson = objectMapper.writeValueAsString(retrievedChunks);
            jdbcTemplate.update("""
                    INSERT INTO public.ai_chat_log (
                        user_id,
                        question,
                        answer,
                        model_name,
                        embedding_model,
                        retrieved_chunks,
                        latency_ms,
                        error_message
                    )
                    VALUES (?, ?, ?, ?, ?, ?::jsonb, ?, ?)
                    """,
                    userId,
                    question,
                    answer,
                    modelName,
                    embeddingModel,
                    chunksJson,
                    (int) latencyMs,
                    errorMessage
            );
        } catch (Exception ignored) {
            // Không để lỗi log làm fail câu trả lời AI
        }
    }
}
