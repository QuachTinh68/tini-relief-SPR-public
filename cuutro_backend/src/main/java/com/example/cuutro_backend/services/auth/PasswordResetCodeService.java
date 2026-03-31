package com.example.cuutro_backend.services.auth;

import java.time.Instant;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ThreadLocalRandom;

import org.springframework.stereotype.Service;

@Service
public class PasswordResetCodeService {
    private static final long CODE_TTL_SECONDS = 10 * 60;
    private final Map<String, ResetCodeEntry> codeStore = new ConcurrentHashMap<>();

    public String issueCode(String email) {
        String normalized = normalize(email);
        String code = String.format("%06d", ThreadLocalRandom.current().nextInt(0, 1_000_000));
        codeStore.put(normalized, new ResetCodeEntry(code, Instant.now().plusSeconds(CODE_TTL_SECONDS)));
        return code;
    }

    public boolean verify(String email, String code) {
        String normalized = normalize(email);
        ResetCodeEntry entry = codeStore.get(normalized);
        if (entry == null) return false;
        if (entry.expiredAt().isBefore(Instant.now())) {
            codeStore.remove(normalized);
            return false;
        }
        return entry.code().equals(code);
    }

    public void consume(String email) {
        codeStore.remove(normalize(email));
    }

    private String normalize(String email) {
        return email == null ? "" : email.trim().toLowerCase(Locale.ROOT);
    }

    private record ResetCodeEntry(String code, Instant expiredAt) {
    }
}
