package com.example.cuutro_backend.utils;

import java.util.regex.Pattern;

public final class CounterpartyNameParser {
    private static final Pattern CHUYEN_TIEN = Pattern.compile(
            "^(.+?)\\s+chuyen\\s+tien",
            Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE
    );

    private CounterpartyNameParser() {
    }

    /**
     * Thử trích họ tên phổ biến trong mô tả CK ("HO TEN chuyen tien ...").
     */
    public static String fromMoTa(String moTa) {
        if (moTa == null) {
            return null;
        }
        String s = moTa.trim();
        if (s.isEmpty()) {
            return null;
        }
        var m = CHUYEN_TIEN.matcher(s);
        if (m.find()) {
            String name = m.group(1).trim();
            return name.isEmpty() ? null : name;
        }
        return null;
    }
}
