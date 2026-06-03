package com.example.cuutro_backend.services.ai;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import com.example.cuutro_backend.dtos.ai.AiRetrievedChunk;

public final class AiChunkMergeUtil {

    private AiChunkMergeUtil() {
    }

    public static List<AiRetrievedChunk> merge(List<AiRetrievedChunk> vectorHits, List<AiRetrievedChunk> keywordHits) {
        Map<UUID, AiRetrievedChunk> merged = new LinkedHashMap<>();
        for (AiRetrievedChunk chunk : vectorHits) {
            merged.put(chunk.chunkId(), chunk);
        }
        for (AiRetrievedChunk chunk : keywordHits) {
            AiRetrievedChunk existing = merged.get(chunk.chunkId());
            if (existing == null) {
                merged.put(chunk.chunkId(), chunk);
            } else {
                double v1 = existing.similarity() == null ? 0.0 : existing.similarity();
                double v2 = chunk.similarity() == null ? 0.0 : chunk.similarity();
                if (v2 > v1) {
                    merged.put(chunk.chunkId(), chunk);
                }
            }
        }
        return new ArrayList<>(merged.values());
    }
}
