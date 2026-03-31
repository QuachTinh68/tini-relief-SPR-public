package com.example.cuutro_backend.dtos.bankledger;

import java.math.BigDecimal;
import java.time.OffsetDateTime;

public record BankLedgerRowResponse(
        String transactionRef,
        String description,
        BigDecimal amount,
        OffsetDateTime occurredAt,
        String accountNo
) {
}
