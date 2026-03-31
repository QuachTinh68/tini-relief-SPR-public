package com.example.cuutro_backend.apis.bankledger;

import java.util.List;
import java.util.Optional;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.cuutro_backend.dtos.bankledger.BankLedgerRowResponse;
import com.example.cuutro_backend.services.bankledger.BankLedgerService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/public/bank-ledger")
@CrossOrigin(origins = { "http://localhost:5173", "http://127.0.0.1:5173" })
@RequiredArgsConstructor
public class BankLedgerController {
    private final BankLedgerService bankLedgerService;

    /**
     * Đồng bộ từ Google Apps Script (nếu đã cấu hình URL), upsert vào DB và trả các dòng mới nhất.
     */
    @GetMapping
    public List<BankLedgerRowResponse> list(
            @RequestParam(value = "accountNo", required = false) String accountNo,
            @RequestParam(value = "limit", defaultValue = "100") int limit
    ) {
        return bankLedgerService.refreshAndList(Optional.ofNullable(accountNo), limit);
    }
}
