package com.example.cuutro_backend.services.ai;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.security.MessageDigest;
import java.util.ArrayList;
import java.util.HexFormat;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Stream;

import org.springframework.stereotype.Service;

import com.example.cuutro_backend.config.AiIngestProperties;
import com.example.cuutro_backend.dtos.ai.AiIngestDtos.IngestAllSummaryResponse;
import com.example.cuutro_backend.dtos.ai.AiIngestDtos.IngestFileResult;
import com.example.cuutro_backend.dtos.ai.AiIngestDtos.IngestFolderRequest;
import com.example.cuutro_backend.dtos.ai.AiIngestDtos.IngestSummaryResponse;
import com.example.cuutro_backend.repositories.ai.AiDocumentWriteJdbcRepository;
import com.example.cuutro_backend.services.ai.AiMarkdownChunker.TextChunk;

@Service
public class AiIngestService {

    private record ScopeFolderSpec(String subDirectory, String roleScope, String sourceType, String module) {}

    private static final List<ScopeFolderSpec> DEFAULT_SCOPE_FOLDERS = List.of(
            new ScopeFolderSpec("public", "PUBLIC", "FAQ", "GENERAL"),
            new ScopeFolderSpec("user", "USER", "USER_GUIDE", "GENERAL"),
            new ScopeFolderSpec("volunteer", "VOLUNTEER", "VOLUNTEER_GUIDE", "GENERAL"),
            new ScopeFolderSpec("admin", "ADMIN", "ADMIN_GUIDE", "GENERAL")
    );

    private final GeminiClient geminiClient;
    private final AiMarkdownChunker chunker;
    private final AiDocumentWriteJdbcRepository writeRepository;
    private final AiIngestProperties ingestProperties;

    public AiIngestService(
            GeminiClient geminiClient,
            AiMarkdownChunker chunker,
            AiDocumentWriteJdbcRepository writeRepository,
            AiIngestProperties ingestProperties
    ) {
        this.geminiClient = geminiClient;
        this.chunker = chunker;
        this.writeRepository = writeRepository;
        this.ingestProperties = ingestProperties;
    }

    /** Nạp toàn bộ kho tài liệu: public + user + volunteer + admin. */
    public IngestAllSummaryResponse ingestAllKnowledgeBase() {
        geminiClient.requireConfigured();
        Path knowledgeBaseRoot = resolveDirectory(ingestProperties.faqDirectory());

        List<IngestSummaryResponse> scopeResults = new ArrayList<>();
        int totalFiles = 0;
        int totalChunks = 0;

        for (ScopeFolderSpec spec : DEFAULT_SCOPE_FOLDERS) {
            Path scopeDir = knowledgeBaseRoot.resolve(spec.subDirectory());
            if (!Files.isDirectory(scopeDir)) {
                continue;
            }
            IngestSummaryResponse summary = ingestFolder(new IngestFolderRequest(
                    scopeDir.toString(),
                    spec.sourceType(),
                    spec.roleScope(),
                    spec.module()
            ));
            scopeResults.add(summary);
            totalFiles += summary.filesProcessed();
            totalChunks += summary.chunksIngested();
        }

        if (scopeResults.isEmpty()) {
            throw new IllegalArgumentException(
                    "Không tìm thấy thư mục con public/user/volunteer/admin trong: "
                            + knowledgeBaseRoot.toAbsolutePath()
            );
        }

        return new IngestAllSummaryResponse(
                knowledgeBaseRoot.toAbsolutePath().toString(),
                totalFiles,
                totalChunks,
                writeRepository.countActiveChunks(),
                scopeResults
        );
    }

    /** @deprecated dùng {@link #ingestAllKnowledgeBase()}; giữ tương thích API cũ. */
    public IngestSummaryResponse ingestDefaultFaqFolder() {
        IngestAllSummaryResponse all = ingestAllKnowledgeBase();
        if (all.scopes().isEmpty()) {
            throw new IllegalStateException("Ingest không có kết quả.");
        }
        return all.scopes().get(0);
    }

    public IngestSummaryResponse ingestFolder(IngestFolderRequest request) {
        geminiClient.requireConfigured();

        String relative = request.relativePath() == null || request.relativePath().isBlank()
                ? ingestProperties.faqDirectory()
                : request.relativePath().trim();
        Path directory = resolveDirectory(relative);

        if (!Files.isDirectory(directory)) {
            throw new IllegalArgumentException("Thư mục không tồn tại: " + directory.toAbsolutePath());
        }

        String sourceType = normalizeSourceType(request.sourceType());
        String roleScope = normalizeRoleScope(request.roleScope());
        String module = normalizeModule(request.module());

        List<IngestFileResult> fileResults = new ArrayList<>();
        Set<String> ingestedFileNames = new HashSet<>();
        int totalChunks = 0;

        try (Stream<Path> paths = Files.list(directory)) {
            List<Path> mdFiles = paths
                    .filter(Files::isRegularFile)
                    .filter(p -> p.getFileName().toString().toLowerCase().endsWith(".md"))
                    .sorted()
                    .toList();

            if (mdFiles.isEmpty()) {
                throw new IllegalArgumentException("Không có file .md trong: " + directory.toAbsolutePath());
            }

            for (Path file : mdFiles) {
                String fileName = file.getFileName().toString();
                ingestedFileNames.add(fileName);
                IngestFileResult result = ingestFile(file, sourceType, roleScope, module);
                fileResults.add(result);
                if ("OK".equals(result.status())) {
                    totalChunks += result.chunksIngested();
                }
                sleepBetweenFiles();
            }
        } catch (IOException ex) {
            throw new IllegalStateException("Không đọc được thư mục: " + ex.getMessage(), ex);
        }

        writeRepository.deactivateDocumentsInScopeExcept(roleScope, ingestedFileNames);

        return new IngestSummaryResponse(
                directory.toAbsolutePath().toString(),
                roleScope,
                fileResults.size(),
                totalChunks,
                writeRepository.countActiveChunks(),
                fileResults
        );
    }

    public IngestFileResult ingestFile(
            Path filePath,
            String sourceType,
            String roleScope,
            String module
    ) {
        geminiClient.requireConfigured();
        String fileName = filePath.getFileName().toString();

        try {
            String rawMarkdown = Files.readString(filePath, StandardCharsets.UTF_8);
            String fileHash = sha256(rawMarkdown);

            AiMarkdownFrontMatter.ParsedFrontMatter parsed = AiMarkdownFrontMatter.parse(rawMarkdown);
            Map<String, String> meta = parsed.fields();

            String resolvedTitle = pickMeta(meta, "title",
                    chunker.extractTitle(parsed.bodyMarkdown(), fileName.replace(".md", "")));
            String resolvedSourceType = normalizeSourceType(
                    pickMeta(meta, "source_type", sourceType));
            String resolvedModule = normalizeModule(
                    pickMeta(meta, "module", module));
            String resolvedRoleScope = normalizeRoleScope(
                    pickMeta(meta, "role_scope", roleScope));
            int versionNo = AiMarkdownFrontMatter.parseVersion(meta.get("version"), 1);
            List<String> tags = AiMarkdownFrontMatter.parseTags(meta.get("tags"));

            Optional<UUID> existing = writeRepository.findDocumentIdByFileNameAndRoleScope(
                    fileName,
                    resolvedRoleScope
            );
            if (existing.isPresent()) {
                Optional<String> storedHash = writeRepository.findDocumentFileHash(existing.get());
                if (storedHash.isPresent() && storedHash.get().equals(fileHash)) {
                    return new IngestFileResult(
                            fileName,
                            existing.get(),
                            0,
                            "SKIPPED",
                            "Nội dung file không đổi"
                    );
                }
            }

            UUID documentId;
            if (existing.isPresent()) {
                documentId = existing.get();
                writeRepository.updateDocumentMetadata(
                        documentId,
                        resolvedTitle,
                        resolvedSourceType,
                        resolvedModule,
                        resolvedRoleScope,
                        versionNo
                );
                writeRepository.deleteChunksByDocumentId(documentId);
            } else {
                documentId = writeRepository.insertDocument(
                        resolvedTitle,
                        resolvedSourceType,
                        resolvedModule,
                        resolvedRoleScope,
                        fileName,
                        "text/markdown"
                );
            }

            List<TextChunk> chunks = chunker.chunk(parsed.bodyMarkdown(), ingestProperties.chunkMaxChars());
            int ingested = 0;

            for (TextChunk chunk : chunks) {
                String embedInput = chunk.heading().isBlank()
                        ? chunk.content()
                        : chunk.heading() + "\n" + chunk.content();
                List<Double> embedding = geminiClient.embedText(embedInput);
                String vectorLiteral = geminiClient.toPgVectorLiteral(embedding);

                Map<String, Object> chunkMeta = new java.util.LinkedHashMap<>();
                chunkMeta.put("file", fileName);
                chunkMeta.put("roleScope", resolvedRoleScope);
                chunkMeta.put("module", resolvedModule);
                chunkMeta.put("sourcePath", filePath.toAbsolutePath().toString());
                chunkMeta.put("fileHash", fileHash);
                if (!tags.isEmpty()) {
                    chunkMeta.put("tags", tags);
                }

                writeRepository.insertChunk(
                        documentId,
                        chunk.index(),
                        chunk.heading(),
                        chunk.content(),
                        sha256(chunk.content()),
                        vectorLiteral,
                        vectorLiteral,
                        chunkMeta
                );
                ingested++;
                sleepBetweenEmbeds();
            }

            return new IngestFileResult(fileName, documentId, ingested, "OK", null);
        } catch (Exception ex) {
            return new IngestFileResult(fileName, null, 0, "ERROR", ex.getMessage());
        }
    }

    private static String pickMeta(Map<String, String> meta, String key, String fallback) {
        if (meta == null || !meta.containsKey(key)) {
            return fallback;
        }
        String value = meta.get(key);
        return value == null || value.isBlank() ? fallback : value.trim();
    }

    private Path resolveDirectory(String relativePath) {
        Path path = Path.of(relativePath);
        if (path.isAbsolute()) {
            return path.normalize();
        }
        return Path.of(System.getProperty("user.dir")).resolve(path).normalize();
    }

    private static String normalizeSourceType(String value) {
        if (value == null || value.isBlank()) {
            return "FAQ";
        }
        return value.trim().toUpperCase();
    }

    private static String normalizeRoleScope(String value) {
        if (value == null || value.isBlank()) {
            return "PUBLIC";
        }
        return value.trim().toUpperCase();
    }

    private static String normalizeModule(String value) {
        if (value == null || value.isBlank()) {
            return "GENERAL";
        }
        return value.trim().toUpperCase();
    }

    private static String sha256(String input) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(input.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(hash);
        } catch (Exception ex) {
            return null;
        }
    }

    private void sleepBetweenEmbeds() {
        try {
            Thread.sleep(350);
        } catch (InterruptedException ex) {
            Thread.currentThread().interrupt();
        }
    }

    private void sleepBetweenFiles() {
        try {
            Thread.sleep(500);
        } catch (InterruptedException ex) {
            Thread.currentThread().interrupt();
        }
    }
}
