package com.example.cuutro_backend.services.ai;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.function.Supplier;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;

import com.example.cuutro_backend.config.AiIngestProperties;
import com.example.cuutro_backend.config.GeminiProperties;
import com.example.cuutro_backend.exceptions.GeminiApiException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

@Component
public class GeminiClient {

    private final RestClient restClient;
    private final GeminiProperties properties;
    private final AiIngestProperties ingestProperties;

    public GeminiClient(
            ObjectMapper objectMapper,
            GeminiProperties properties,
            AiIngestProperties ingestProperties
    ) {
        this.properties = properties;
        this.ingestProperties = ingestProperties;
        this.restClient = RestClient.builder()
                .baseUrl(properties.apiBaseUrl())
                .defaultHeader("x-goog-api-key", properties.apiKey())
                .build();
    }

    public void requireConfigured() {
        if (!properties.isConfigured()) {
            throw new IllegalStateException(
                    "Chưa cấu hình GEMINI_API_KEY. Đặt biến môi trường GEMINI_API_KEY hoặc gemini.api-key trong application-local.yaml."
            );
        }
    }

    public List<Double> embedText(String text) {
        requireConfigured();
        return withRetry(() -> {
            Map<String, Object> body = Map.of(
                    "content", Map.of(
                            "parts", List.of(Map.of("text", text))
                    ),
                    "outputDimensionality", properties.embeddingDimension()
            );

            JsonNode response = restClient.post()
                    .uri("/models/{model}:embedContent", properties.embeddingModel())
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(body)
                    .retrieve()
                    .body(JsonNode.class);

            if (response == null) {
                throw new GeminiApiException(HttpStatus.BAD_GATEWAY, "Gemini embedding trả về rỗng");
            }

            JsonNode valuesNode = response.path("embedding").path("values");
            if (!valuesNode.isArray() || valuesNode.isEmpty()) {
                throw new GeminiApiException(HttpStatus.BAD_GATEWAY, "Gemini embedding không có vector values");
            }

            List<Double> values = new ArrayList<>();
            valuesNode.forEach(node -> values.add(node.asDouble()));
            if (values.size() != properties.embeddingDimension()) {
                throw new GeminiApiException(
                        HttpStatus.BAD_GATEWAY,
                        "Kích thước embedding không khớp: nhận " + values.size()
                                + ", cấu hình " + properties.embeddingDimension()
                );
            }
            return values;
        });
    }

    public String generateAnswer(String prompt) {
        requireConfigured();
        return withRetry(() -> {
            Map<String, Object> body = Map.of(
                    "contents", List.of(
                            Map.of(
                                    "role", "user",
                                    "parts", List.of(Map.of("text", prompt))
                            )
                    )
            );

            JsonNode response = restClient.post()
                    .uri("/models/{model}:generateContent", properties.chatModel())
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(body)
                    .retrieve()
                    .body(JsonNode.class);

            if (response == null) {
                return "Xin lỗi, hệ thống AI chưa tạo được câu trả lời.";
            }

            return response
                    .path("candidates")
                    .path(0)
                    .path("content")
                    .path("parts")
                    .path(0)
                    .path("text")
                    .asText("Xin lỗi, hệ thống AI chưa tạo được câu trả lời.");
        });
    }

    public String toPgVectorLiteral(List<Double> embedding) {
        StringBuilder sb = new StringBuilder("[");
        for (int i = 0; i < embedding.size(); i++) {
            if (i > 0) {
                sb.append(",");
            }
            sb.append(embedding.get(i));
        }
        sb.append("]");
        return sb.toString();
    }

    public String chatModel() {
        return properties.chatModel();
    }

    public String embeddingModel() {
        return properties.embeddingModel();
    }

    private <T> T withRetry(Supplier<T> action) {
        int attempts = ingestProperties.embedRetryAttempts();
        long delayMs = ingestProperties.embedRetryDelayMs();
        RuntimeException last = null;

        for (int attempt = 1; attempt <= attempts; attempt++) {
            try {
                return action.get();
            } catch (RestClientResponseException ex) {
                last = mapGeminiError(ex);
                if (ex.getStatusCode().value() == 429 && attempt < attempts) {
                    sleep(delayMs * attempt);
                    continue;
                }
                throw last;
            } catch (GeminiApiException ex) {
                throw ex;
            } catch (RuntimeException ex) {
                last = ex;
                if (attempt < attempts) {
                    sleep(delayMs * attempt);
                    continue;
                }
                throw ex;
            }
        }
        throw last != null ? last : new GeminiApiException(HttpStatus.BAD_GATEWAY, "Gọi Gemini thất bại");
    }

    private GeminiApiException mapGeminiError(RestClientResponseException ex) {
        int code = ex.getStatusCode().value();
        String body = ex.getResponseBodyAsString();
        String detail = body != null && body.length() > 300 ? body.substring(0, 300) + "..." : body;

        if (code == 429) {
            return new GeminiApiException(
                    HttpStatus.TOO_MANY_REQUESTS,
                    "Gemini API đang giới hạn tần suất (429). Vui lòng thử lại sau vài phút.",
                    ex
            );
        }
        if (code == 401 || code == 403) {
            return new GeminiApiException(
                    HttpStatus.UNAUTHORIZED,
                    "API key Gemini không hợp lệ hoặc không có quyền.",
                    ex
            );
        }
        if (code == 404) {
            return new GeminiApiException(
                    HttpStatus.BAD_GATEWAY,
                    "Trợ lý AI tạm thời không khả dụng. Vui lòng thử lại sau ít phút.",
                    ex
            );
        }
        if (code == 503 || code == 502 || code == 504) {
            return new GeminiApiException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "Hệ thống hiện đang quá tải do lượng truy cập cao. Bạn vui lòng thử lại sau ít phút nhé!",
                    ex
            );
        }
        if (code >= 500) {
            return new GeminiApiException(
                    HttpStatus.BAD_GATEWAY,
                    "Trợ lý AI đang gặp sự cố kỹ thuật. Vui lòng thử lại sau.",
                    ex
            );
        }
        return new GeminiApiException(
                HttpStatus.BAD_GATEWAY,
                "Không thể kết nối dịch vụ AI. Vui lòng thử lại sau.",
                ex
        );
    }

    private static void sleep(long ms) {
        try {
            Thread.sleep(ms);
        } catch (InterruptedException ie) {
            Thread.currentThread().interrupt();
            throw new GeminiApiException(HttpStatus.SERVICE_UNAVAILABLE, "Bị ngắt khi chờ Gemini API");
        }
    }
}
