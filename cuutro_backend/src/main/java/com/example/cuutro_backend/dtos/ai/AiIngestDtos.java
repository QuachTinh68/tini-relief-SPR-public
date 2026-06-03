package com.example.cuutro_backend.dtos.ai;

import java.util.List;
import java.util.UUID;

public class AiIngestDtos {

    public record IngestFolderRequest(
            String relativePath,
            String sourceType,
            String roleScope,
            String module
    ) {}

    public record IngestFileResult(
            String fileName,
            UUID documentId,
            int chunksIngested,
            String status,
            String message
    ) {}

    public record IngestSummaryResponse(
            String directory,
            String roleScope,
            int filesProcessed,
            int chunksIngested,
            int totalChunksInDb,
            List<IngestFileResult> files
    ) {}

    public record IngestAllSummaryResponse(
            String knowledgeBaseDirectory,
            int totalFilesProcessed,
            int totalChunksIngested,
            int totalChunksInDb,
            List<IngestSummaryResponse> scopes
    ) {}
}
