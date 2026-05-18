package com.example.cuutro_backend.repositories;

import java.util.List;
import java.util.UUID;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import lombok.RequiredArgsConstructor;

@Repository
@RequiredArgsConstructor
public class CampaignPinJdbcRepository {
    private final JdbcTemplate jdbcTemplate;

    public List<UUID> findPinnedCampaignIds() {
        return jdbcTemplate.queryForList("""
                select id
                from chien_dich
                where coalesce(is_pinned, false) = true
                order by pinned_at desc nulls last, created_at desc
                """, UUID.class);
    }

    public boolean setPinned(UUID campaignId, boolean pinned) {
        int updated = jdbcTemplate.update("""
                update chien_dich
                set is_pinned = ?,
                    pinned_at = case when ? then now() else null end
                where id = ?
                """, pinned, pinned, campaignId);
        return updated > 0;
    }
}
