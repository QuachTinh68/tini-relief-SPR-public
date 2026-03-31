package com.example.cuutro_backend.services.bankledger;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.List;
import java.util.Optional;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import com.example.cuutro_backend.config.BankLedgerProperties;
import com.example.cuutro_backend.dtos.bankledger.BankLedgerRowResponse;
import com.example.cuutro_backend.repositories.BankLedgerJdbcRepository;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class BankLedgerService {
    private static final Logger log = LoggerFactory.getLogger(BankLedgerService.class);
    private static final ZoneId VN = ZoneId.of("Asia/Ho_Chi_Minh");
    private static final DateTimeFormatter LOCAL_TS = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");
    private static final String KEY_REF = "Mã GD";
    private static final String KEY_DESC = "Mô tả";
    private static final String KEY_AMOUNT = "Giá trị";
    private static final String KEY_TIME = "Ngày diễn ra";
    private static final String KEY_ACCOUNT = "Số tài khoản";
    private static final String SOURCE = "GOOGLE_APPS_SCRIPT";

    private final BankLedgerProperties properties;
    private final BankLedgerJdbcRepository bankLedgerJdbcRepository;
    private final ObjectMapper objectMapper;

    public List<BankLedgerRowResponse> refreshAndList(Optional<String> accountNo, int limit) {
        String url = properties.appsScriptUrl();
        if (url != null && !url.isBlank()) {
            try {
                syncFromAppsScript(url);
            } catch (Exception e) {
                log.warn("Không đồng bộ được sao kê từ Apps Script: {}", e.getMessage());
            }
        }
        return bankLedgerJdbcRepository.findRecent(accountNo, limit);
    }

    private void syncFromAppsScript(String url) {
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(15_000);
        factory.setReadTimeout(45_000);
        RestClient client = RestClient.builder()
                .requestFactory(factory)
                .build();
        String body = client.get()
                .uri(url)
                .retrieve()
                .body(String.class);
        if (body == null || body.isBlank()) {
            throw new RestClientException("Body rỗng từ Apps Script");
        }
        JsonNode root;
        try {
            root = objectMapper.readTree(body);
        } catch (JsonProcessingException e) {
            throw new RestClientException("JSON không hợp lệ từ Apps Script", e);
        }
        if (root.path("error").asBoolean(false)) {
            throw new RestClientException("Apps Script trả error=true");
        }
        JsonNode data = root.path("data");
        if (!data.isArray()) {
            throw new RestClientException("Trường data không phải mảng");
        }
        for (JsonNode row : data) {
            if (!row.isObject()) {
                continue;
            }
            String refRaw = row.path(KEY_REF).asText("");
            if (KEY_REF.equals(refRaw)) {
                continue;
            }
            if (refRaw.isBlank()) {
                continue;
            }
            String maGd = refRaw.strip();
            String soTk = row.path(KEY_ACCOUNT).asText("").strip();
            String moTa = row.path(KEY_DESC).asText(null);
            JsonNode amountNode = row.path(KEY_AMOUNT);
            BigDecimal soTien;
            if (amountNode.isNumber()) {
                soTien = amountNode.decimalValue();
            } else {
                String asText = amountNode.asText("").replace(",", "").strip();
                soTien = asText.isBlank() ? BigDecimal.ZERO : new BigDecimal(asText);
            }
            OffsetDateTime thoiDiem = parseTime(row.path(KEY_TIME).asText(null));
            if (soTk.isBlank()) {
                continue;
            }
            bankLedgerJdbcRepository.upsertRow(maGd, soTk, moTa, soTien, thoiDiem, SOURCE);
        }
    }

    private OffsetDateTime parseTime(String raw) {
        if (raw == null || raw.isBlank()) {
            return OffsetDateTime.now(VN);
        }
        String s = raw.strip();
        try {
            LocalDateTime ldt = LocalDateTime.parse(s, LOCAL_TS);
            return ldt.atZone(VN).toOffsetDateTime();
        } catch (DateTimeParseException e) {
            log.debug("Không parse được thời gian '{}', dùng now()", raw);
            return OffsetDateTime.now(VN);
        }
    }
}
