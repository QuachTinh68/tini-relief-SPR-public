package com.example.cuutro_backend.exceptions;

import java.util.LinkedHashMap;
import java.util.Locale;
import java.util.Map;

import org.springframework.dao.DataAccessException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import org.springframework.web.server.ResponseStatusException;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, Object>> handleValidation(MethodArgumentNotValidException ex) {
        Map<String, String> errors = new LinkedHashMap<>();
        for (FieldError fieldError : ex.getBindingResult().getFieldErrors()) {
            errors.putIfAbsent(fieldError.getField(), fieldError.getDefaultMessage());
        }

        String firstMessage = errors.values().stream().findFirst().orElse("Dữ liệu không hợp lệ");

        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("message", firstMessage);
        payload.put("errors", errors);
        payload.put("status", HttpStatus.BAD_REQUEST.value());
        return ResponseEntity.badRequest().body(payload);
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<Map<String, Object>> handleIllegalArgument(IllegalArgumentException ex) {
        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("message", ex.getMessage());
        payload.put("status", HttpStatus.BAD_REQUEST.value());
        return ResponseEntity.badRequest().body(payload);
    }

    @ExceptionHandler(IllegalStateException.class)
    public ResponseEntity<Map<String, Object>> handleIllegalState(IllegalStateException ex) {
        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("message", ex.getMessage());
        payload.put("status", HttpStatus.SERVICE_UNAVAILABLE.value());
        return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(payload);
    }

    @ExceptionHandler(GeminiApiException.class)
    public ResponseEntity<Map<String, Object>> handleGeminiApi(GeminiApiException ex) {
        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("message", ex.getMessage());
        payload.put("status", ex.getStatus().value());
        return ResponseEntity.status(ex.getStatus()).body(payload);
    }

    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<Map<String, Object>> handleResponseStatus(ResponseStatusException ex) {
        HttpStatus status = HttpStatus.valueOf(ex.getStatusCode().value());
        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("message", ex.getReason() == null ? "Yêu cầu thất bại" : ex.getReason());
        payload.put("status", status.value());
        return ResponseEntity.status(status).body(payload);
    }

    @ExceptionHandler(MaxUploadSizeExceededException.class)
    public ResponseEntity<Map<String, Object>> handleMaxUploadSize(MaxUploadSizeExceededException ex) {
        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("message", "Tệp quá lớn. Mỗi tệp tối đa 30MB.");
        payload.put("status", HttpStatus.PAYLOAD_TOO_LARGE.value());
        return ResponseEntity.status(HttpStatus.PAYLOAD_TOO_LARGE).body(payload);
    }

    @ExceptionHandler(DataAccessException.class)
    public ResponseEntity<Map<String, Object>> handleDataAccess(DataAccessException ex) {
        String detail = ex.getMostSpecificCause() != null ? ex.getMostSpecificCause().getMessage() : ex.getMessage();
        if (detail != null && detail.toLowerCase(Locale.ROOT).contains("numeric field overflow")) {
            Map<String, Object> payload = new LinkedHashMap<>();
            payload.put(
                    "message",
                    "Số lượng hoặc số tiền nhu cầu vượt quá giới hạn cho phép. Vui lòng kiểm tra lại."
            );
            payload.put("status", HttpStatus.BAD_REQUEST.value());
            return ResponseEntity.badRequest().body(payload);
        }

        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("message", "Hệ thống đang bận. Vui lòng thử lại sau.");
        payload.put("status", HttpStatus.INTERNAL_SERVER_ERROR.value());
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(payload);
    }
}
