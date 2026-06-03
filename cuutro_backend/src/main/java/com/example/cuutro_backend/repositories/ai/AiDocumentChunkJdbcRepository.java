package com.example.cuutro_backend.repositories.ai;

import java.sql.ResultSet;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import com.example.cuutro_backend.dtos.ai.AiRetrievedChunk;
import com.example.cuutro_backend.services.ai.VectorSimilarity;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;

@Repository
public class AiDocumentChunkJdbcRepository {

    private final JdbcTemplate jdbcTemplate;
    private final ObjectMapper objectMapper;

    public AiDocumentChunkJdbcRepository(JdbcTemplate jdbcTemplate, ObjectMapper objectMapper) {
        this.jdbcTemplate = jdbcTemplate;
        this.objectMapper = objectMapper;
    }

    public List<AiRetrievedChunk> searchSimilar(
            String queryEmbeddingLiteral,
            List<String> allowedScopes,
            String module,
            int topK
    ) {
        if (hasPgVectorColumn() && hasPopulatedPgVectors()) {
            try {
                return searchWithPgVector(queryEmbeddingLiteral, allowedScopes, module, topK);
            } catch (Exception ex) {
                // Fallback khi pgvector chưa có dữ liệu hoặc extension lỗi
            }
        }
        return searchWithJsonEmbedding(queryEmbeddingLiteral, allowedScopes, module, topK);
    }

    private boolean hasPopulatedPgVectors() {
        if (!hasPgVectorColumn()) {
            return false;
        }
        Boolean exists = jdbcTemplate.queryForObject("""
                SELECT EXISTS (
                    SELECT 1 FROM public.ai_document_chunk WHERE embedding IS NOT NULL
                )
                """, Boolean.class);
        return Boolean.TRUE.equals(exists);
    }

    private boolean hasPgVectorColumn() {
        Integer count = jdbcTemplate.queryForObject("""
                SELECT COUNT(*)
                FROM information_schema.columns
                WHERE table_schema = 'public'
                  AND table_name = 'ai_document_chunk'
                  AND column_name = 'embedding'
                """, Integer.class);
        return count != null && count > 0;
    }

    private List<AiRetrievedChunk> searchWithPgVector(
            String queryEmbeddingLiteral,
            List<String> allowedScopes,
            String module,
            int topK
    ) {
        String sql = """
                SELECT
                    c.id AS chunk_id,
                    c.document_id,
                    d.title,
                    d.source_type,
                    d.module,
                    d.role_scope,
                    c.chunk_index,
                    c.heading,
                    c.content,
                    c.metadata_json,
                    1 - (c.embedding <=> ?::vector) AS similarity
                FROM public.ai_document_chunk c
                JOIN public.ai_document d ON d.id = c.document_id
                WHERE
                    c.is_active = true
                    AND d.is_active = true
                    AND c.embedding IS NOT NULL
                    AND d.role_scope = ANY (?)
                    AND (?::text IS NULL OR d.module = ?::text)
                ORDER BY c.embedding <=> ?::vector
                LIMIT ?
                """;

        return jdbcTemplate.query(
                sql,
                ps -> {
                    ps.setString(1, queryEmbeddingLiteral);
                    ps.setArray(2, ps.getConnection().createArrayOf("text", allowedScopes.toArray()));
                    ps.setString(3, module);
                    ps.setString(4, module);
                    ps.setString(5, queryEmbeddingLiteral);
                    ps.setInt(6, topK);
                },
                (rs, rowNum) -> mapChunk(rs)
        );
    }

    private List<AiRetrievedChunk> searchWithJsonEmbedding(
            String queryEmbeddingLiteral,
            List<String> allowedScopes,
            String module,
            int topK
    ) {
        List<Double> queryVector = VectorSimilarity.parsePgVectorLiteral(queryEmbeddingLiteral);

        String sql = """
                SELECT
                    c.id AS chunk_id,
                    c.document_id,
                    d.title,
                    d.source_type,
                    d.module,
                    d.role_scope,
                    c.chunk_index,
                    c.heading,
                    c.content,
                    c.metadata_json,
                    c.embedding_json
                FROM public.ai_document_chunk c
                JOIN public.ai_document d ON d.id = c.document_id
                WHERE
                    c.is_active = true
                    AND d.is_active = true
                    AND c.embedding_json IS NOT NULL
                    AND d.role_scope = ANY (?)
                    AND (?::text IS NULL OR d.module = ?::text)
                LIMIT 500
                """;

        List<ScoredChunk> candidates = jdbcTemplate.query(
                sql,
                ps -> {
                    ps.setArray(1, ps.getConnection().createArrayOf("text", allowedScopes.toArray()));
                    ps.setString(2, module);
                    ps.setString(3, module);
                },
                (rs, rowNum) -> {
                    AiRetrievedChunk base = mapChunk(rs);
                    List<Double> chunkVector = VectorSimilarity.parsePgVectorLiteral(rs.getString("embedding_json"));
                    double similarity = VectorSimilarity.cosine(queryVector, chunkVector);
                    return new ScoredChunk(base, similarity);
                }
        );

        return candidates.stream()
                .sorted(Comparator.comparingDouble(ScoredChunk::similarity).reversed())
                .limit(topK)
                .map(sc -> new AiRetrievedChunk(
                        sc.chunk().chunkId(),
                        sc.chunk().documentId(),
                        sc.chunk().title(),
                        sc.chunk().sourceType(),
                        sc.chunk().module(),
                        sc.chunk().roleScope(),
                        sc.chunk().chunkIndex(),
                        sc.chunk().heading(),
                        sc.chunk().content(),
                        sc.chunk().metadata(),
                        sc.similarity()
                ))
                .toList();
    }

    private AiRetrievedChunk mapChunk(ResultSet rs) throws java.sql.SQLException {
        Map<String, Object> metadata = Map.of();
        String metaJson = rs.getString("metadata_json");
        if (metaJson != null && !metaJson.isBlank()) {
            try {
                metadata = objectMapper.readValue(
                        metaJson,
                        new TypeReference<Map<String, Object>>() {}
                );
            } catch (Exception ignored) {
                metadata = Map.of();
            }
        }

        return new AiRetrievedChunk(
                rs.getObject("chunk_id", UUID.class),
                rs.getObject("document_id", UUID.class),
                rs.getString("title"),
                rs.getString("source_type"),
                rs.getString("module"),
                rs.getString("role_scope"),
                rs.getInt("chunk_index"),
                rs.getString("heading"),
                rs.getString("content"),
                metadata,
                readSimilarity(rs)
        );
    }

    private static Double readSimilarity(ResultSet rs) {
        try {
            rs.findColumn("similarity");
            double value = rs.getDouble("similarity");
            return rs.wasNull() ? null : value;
        } catch (Exception ex) {
            return null;
        }
    }

    /**
     * Tìm theo từ khóa / mã trạng thái / đường dẫn API (hybrid với vector).
     */
    public List<AiRetrievedChunk> searchByKeyword(
            String question,
            List<String> allowedScopes,
            String module,
            int topK
    ) {
        if (question == null || question.isBlank()) {
            return List.of();
        }
        String pattern = "%" + question.trim().replace("%", "").replace("_", "") + "%";
        String sql = """
                SELECT
                    c.id AS chunk_id,
                    c.document_id,
                    d.title,
                    d.source_type,
                    d.module,
                    d.role_scope,
                    c.chunk_index,
                    c.heading,
                    c.content,
                    c.metadata_json
                FROM public.ai_document_chunk c
                JOIN public.ai_document d ON d.id = c.document_id
                WHERE
                    c.is_active = true
                    AND d.is_active = true
                    AND d.role_scope = ANY (?)
                    AND (?::text IS NULL OR d.module = ?::text)
                    AND (
                        c.content ILIKE ?
                        OR c.heading ILIKE ?
                        OR d.title ILIKE ?
                    )
                LIMIT ?
                """;

        List<AiRetrievedChunk> rows = jdbcTemplate.query(
                sql,
                ps -> {
                    ps.setArray(1, ps.getConnection().createArrayOf("text", allowedScopes.toArray()));
                    ps.setString(2, module);
                    ps.setString(3, module);
                    ps.setString(4, pattern);
                    ps.setString(5, pattern);
                    ps.setString(6, pattern);
                    ps.setInt(7, Math.max(topK, 10));
                },
                (rs, rowNum) -> mapChunk(rs)
        );

        return rows.stream()
                .map(c -> new AiRetrievedChunk(
                        c.chunkId(),
                        c.documentId(),
                        c.title(),
                        c.sourceType(),
                        c.module(),
                        c.roleScope(),
                        c.chunkIndex(),
                        c.heading(),
                        c.content(),
                        c.metadata(),
                        0.55
                ))
                .limit(topK)
                .toList();
    }

    private record ScoredChunk(AiRetrievedChunk chunk, double similarity) {}
}
