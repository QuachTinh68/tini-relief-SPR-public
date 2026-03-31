package com.example.cuutro_backend.repositories;

import java.math.BigDecimal;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

import com.example.cuutro_backend.dtos.bankledger.BankLedgerRowResponse;

import lombok.RequiredArgsConstructor;

@Repository
@RequiredArgsConstructor
public class BankLedgerJdbcRepository {
    private static final String UPSERT = """
            insert into lich_su_bien_dong_tk(id, ma_gd_ngoai, so_tai_khoan, mo_ta, so_tien, thoi_diem, nguon_sync, updated_at)
            values (gen_random_uuid(), ?, ?, ?, ?, ?, ?, now())
            on conflict (ma_gd_ngoai, so_tai_khoan) do update set
              mo_ta = excluded.mo_ta,
              so_tien = excluded.so_tien,
              thoi_diem = excluded.thoi_diem,
              updated_at = now()
            """;
    private final JdbcTemplate jdbcTemplate;

    public void upsertRow(
            String maGd,
            String soTk,
            String moTa,
            BigDecimal soTien,
            OffsetDateTime thoiDiem,
            String nguonSync
    ) {
        jdbcTemplate.update(UPSERT, maGd, soTk, moTa, soTien, thoiDiem, nguonSync);
    }

    public List<BankLedgerRowResponse> findRecent(Optional<String> accountNo, int limit) {
        int lim = Math.max(1, Math.min(limit, 500));
        String acc = accountNo.filter(s -> !s.isBlank()).orElse(null);
        if (acc == null) {
            String sql = """
                    select ma_gd_ngoai, so_tai_khoan, mo_ta, so_tien, thoi_diem
                    from lich_su_bien_dong_tk
                    order by thoi_diem desc
                    limit ?
                    """;
            return jdbcTemplate.query(sql, rowMapper(), lim);
        }
        String sql = """
                select ma_gd_ngoai, so_tai_khoan, mo_ta, so_tien, thoi_diem
                from lich_su_bien_dong_tk
                where so_tai_khoan = ?
                order by thoi_diem desc
                limit ?
                """;
        return jdbcTemplate.query(sql, rowMapper(), acc, lim);
    }

    private RowMapper<BankLedgerRowResponse> rowMapper() {
        return (ResultSet rs, int rowNum) -> toRow(rs);
    }

    private static BankLedgerRowResponse toRow(ResultSet rs) throws SQLException {
        return new BankLedgerRowResponse(
                rs.getString("ma_gd_ngoai"),
                rs.getString("mo_ta"),
                rs.getBigDecimal("so_tien"),
                rs.getObject("thoi_diem", OffsetDateTime.class),
                rs.getString("so_tai_khoan")
        );
    }
}
