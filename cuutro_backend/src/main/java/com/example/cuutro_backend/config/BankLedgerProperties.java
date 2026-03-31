package com.example.cuutro_backend.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "app.bank-ledger")
public record BankLedgerProperties(
        /**
         * URL deploy doGet của Google Apps Script trả JSON { data: [...], error: bool }.
         */
        String appsScriptUrl,
        /**
         * STK nhận ủng hộ — dùng để khớp dòng sao kê với giao_dich_tien.bank_ref.
         */
        String receiveAccountNumber
) {
    public BankLedgerProperties {
        appsScriptUrl = appsScriptUrl == null ? "" : appsScriptUrl.strip();
        receiveAccountNumber = receiveAccountNumber == null ? "" : receiveAccountNumber.strip();
    }
}
