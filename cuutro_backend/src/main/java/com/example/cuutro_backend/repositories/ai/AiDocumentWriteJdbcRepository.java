package com.example.cuutro_backend.repositories.ai;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import com.fasterxml.jackson.databind.ObjectMapper;

@Repository
public class AiDocumentWriteJdbcRepository {

    private final JdbcTemplate jdbcTemplate;
    private final ObjectMapper objectMapper;
    private Boolean pgVectorColumnCache;

    public AiDocumentWriteJdbcRepository(JdbcTemplate jdbcTemplate, ObjectMapper objectMapper) {
        this.jdbcTemplate = jdbcTemplate;
        this.objectMapper = objectMapper;
    }

    public Optional<UUID> findDocumentIdByFileNameAndRoleScope(String fileName, String roleScope) {
        return jdbcTemplate.query("""
                SELECT id FROM public.ai_document
                WHERE original_file_name = ?
                  AND role_scope = ?
                  AND is_active = true
                LIMIT 1
                """,
                rs -> rs.next() ? Optional.of(rs.getObject("id", UUID.class)) : Optional.empty(),
                fileName,
                roleScope
        );
    }

    public void updateDocumentMetadata(
            UUID documentId,
            String title,
            String sourceType,
            String module,
            String roleScope,
            int versionNo
    ) {
        jdbcTemplate.update("""
                UPDATE public.ai_document
                SET title = ?, source_type = ?, module = ?, role_scope = ?,
                    version_no = ?, updated_at = now()
                WHERE id = ?
                """,
                title, sourceType, module, roleScope, versionNo, documentId
        );
    }

    public Optional<String> findDocumentFileHash(UUID documentId) {
        return jdbcTemplate.query("""
                SELECT metadata_json->>'fileHash'
                FROM public.ai_document_chunk
                WHERE document_id = ? AND is_active = true
                ORDER BY chunk_index
                LIMIT 1
                """,
                rs -> rs.next() ? Optional.ofNullable(rs.getString(1)) : Optional.empty(),
                documentId
        );
    }

    /** Vô hiệu hóa tài liệu cùng scope không còn trong lần ingest hiện tại. */
    public int deactivateDocumentsInScopeExcept(String roleScope, Set<String> keepFileNames) {
        if (keepFileNames == null || keepFileNames.isEmpty()) {
            return jdbcTemplate.update("""
                    UPDATE public.ai_document
                    SET is_active = false, updated_at = now()
                    WHERE role_scope = ? AND is_active = true
                    """, roleScope);
        }
        String[] names = keepFileNames.toArray(String[]::new);
        return jdbcTemplate.update(con -> {
            var ps = con.prepareStatement("""
                    UPDATE public.ai_document
                    SET is_active = false, updated_at = now()
                    WHERE role_scope = ?
                      AND is_active = true
                      AND NOT (original_file_name = ANY (?))
                    """);
            ps.setString(1, roleScope);
            ps.setArray(2, con.createArrayOf("text", names));
            return ps;
        });
    }

    public List<Map<String, Object>> countActiveChunksByRoleScope() {
        return jdbcTemplate.queryForList("""
                SELECT d.role_scope, COUNT(c.id) AS chunk_count
                FROM public.ai_document d
                JOIN public.ai_document_chunk c ON c.document_id = d.id AND c.is_active = true
                WHERE d.is_active = true
                GROUP BY d.role_scope
                ORDER BY d.role_scope
                """);
    }

    public UUID insertDocument(
            String title,
            String sourceType,
            String module,
            String roleScope,
            String fileName,
            String mimeType
    ) {
        UUID id = UUID.randomUUID();
        jdbcTemplate.update("""
                INSERT INTO public.ai_document (
                    id, title, source_type, module, role_scope,
                    original_file_name, original_mime_type, is_active
                ) VALUES (?, ?, ?, ?, ?, ?, ?, true)
                """,
                id, title, sourceType, module, roleScope, fileName, mimeType
        );
        return id;
    }

    public void deactivateDocument(UUID documentId) {
        jdbcTemplate.update(
                "UPDATE public.ai_document SET is_active = false, updated_at = now() WHERE id = ?",
                documentId
        );
    }

    public void deleteChunksByDocumentId(UUID documentId) {
        jdbcTemplate.update("DELETE FROM public.ai_document_chunk WHERE document_id = ?", documentId);
    }

    public void insertChunk(
            UUID documentId,
            int chunkIndex,
            String heading,
            String content,
            String contentHash,
            String embeddingJson,
            String embeddingVectorLiteral,
            Map<String, Object> metadata
    ) {
        String metadataJson = writeJson(metadata);
        if (hasPgVectorColumn() && embeddingVectorLiteral != null) {
            jdbcTemplate.update("""
                    INSERT INTO public.ai_document_chunk (
                        document_id, chunk_index, heading, content, content_hash,
                        metadata_json, embedding_json, embedding, is_active
                    ) VALUES (?, ?, ?, ?, ?, ?::jsonb, ?, ?::vector, true)
                    """,
                    documentId,
                    chunkIndex,
                    heading,
                    content,
                    contentHash,
                    metadataJson,
                    embeddingJson,
                    embeddingVectorLiteral
            );
        } else {
            jdbcTemplate.update("""
                    INSERT INTO public.ai_document_chunk (
                        document_id, chunk_index, heading, content, content_hash,
                        metadata_json, embedding_json, is_active
                    ) VALUES (?, ?, ?, ?, ?, ?::jsonb, ?, true)
                    """,
                    documentId,
                    chunkIndex,
                    heading,
                    content,
                    contentHash,
                    metadataJson,
                    embeddingJson
            );
        }
    }

    public int countActiveChunks() {
        Integer count = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM public.ai_document_chunk WHERE is_active = true",
                Integer.class
        );
        return count == null ? 0 : count;
    }

    public int countActiveDocuments() {
        Integer count = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM public.ai_document WHERE is_active = true",
                Integer.class
        );
        return count == null ? 0 : count;
    }

    public int countChunksWithEmbeddingJson() {
        Integer count = jdbcTemplate.queryForObject("""
                SELECT COUNT(*) FROM public.ai_document_chunk
                WHERE is_active = true AND embedding_json IS NOT NULL
                """, Integer.class);
        return count == null ? 0 : count;
    }

    public boolean hasPgVectorColumn() {
        if (pgVectorColumnCache != null) {
            return pgVectorColumnCache;
        }
        Integer count = jdbcTemplate.queryForObject("""
                SELECT COUNT(*)
                FROM information_schema.columns
                WHERE table_schema = 'public'
                  AND table_name = 'ai_document_chunk'
                  AND column_name = 'embedding'
                """, Integer.class);
        pgVectorColumnCache = count != null && count > 0;
        return pgVectorColumnCache;
    }

    public boolean hasPopulatedPgVectors() {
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

    private String writeJson(Map<String, Object> metadata) {
        try {
            return objectMapper.writeValueAsString(metadata == null ? Map.of() : metadata);
        } catch (Exception ex) {
            return "{}";
        }
    }
}
