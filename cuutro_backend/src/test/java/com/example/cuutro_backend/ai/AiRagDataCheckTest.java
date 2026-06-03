package com.example.cuutro_backend.ai;

import static org.junit.jupiter.api.Assertions.assertNotNull;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;

@SpringBootTest
@ActiveProfiles("local")
class AiRagDataCheckTest {

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Test
    void printRagDatabaseStats() {
        Integer documents = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM public.ai_document WHERE is_active = true",
                Integer.class
        );
        Integer chunks = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM public.ai_document_chunk WHERE is_active = true",
                Integer.class
        );
        Integer chunksJson = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM public.ai_document_chunk WHERE is_active = true AND embedding_json IS NOT NULL",
                Integer.class
        );
        Integer chunksVector = jdbcTemplate.queryForObject(
                """
                SELECT COUNT(*)
                FROM public.ai_document_chunk
                WHERE is_active = true AND embedding IS NOT NULL
                """,
                Integer.class
        );

        System.out.println("=== AI RAG DB STATS ===");
        System.out.println("active_documents=" + documents);
        System.out.println("active_chunks=" + chunks);
        System.out.println("chunks_with_embedding_json=" + chunksJson);
        System.out.println("chunks_with_pgvector=" + chunksVector);

        jdbcTemplate.query("""
                SELECT d.original_file_name, d.role_scope, COUNT(c.id) AS chunk_count
                FROM public.ai_document d
                LEFT JOIN public.ai_document_chunk c ON c.document_id = d.id AND c.is_active = true
                WHERE d.is_active = true
                GROUP BY d.id, d.original_file_name, d.role_scope
                ORDER BY d.original_file_name
                """, rs -> {
            System.out.println(
                    "  file=" + rs.getString("original_file_name")
                            + " scope=" + rs.getString("role_scope")
                            + " chunks=" + rs.getInt("chunk_count")
            );
        });

        assertNotNull(documents);
    }
}
