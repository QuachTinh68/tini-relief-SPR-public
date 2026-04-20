package com.example.cuutro_backend.repositories;

import java.util.List;
import java.util.Locale;
import java.util.UUID;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import lombok.RequiredArgsConstructor;

@Repository
@RequiredArgsConstructor
public class AdminChienDichJdbcRepository {
    private final JdbcTemplate jdbcTemplate;

    public record YeuCauSnapshot(String title, String description, String status) {}

    public record CampaignKpiCounts(long total, long pending, long active, long ended) {}

    public YeuCauSnapshot findYeuCauSnapshot(UUID yeuCauId) {
        List<YeuCauSnapshot> rows = jdbcTemplate.query(
                """
                        select y.title, y.description, cast(y.status as text) as status
                        from yeu_cau y
                        where y.id = ?
                        """,
                (rs, __) -> new YeuCauSnapshot(
                        rs.getString("title"),
                        rs.getString("description"),
                        rs.getString("status")
                ),
                yeuCauId
        );
        return rows.isEmpty() ? null : rows.get(0);
    }

    public boolean existsChienDichForYeuCau(UUID yeuCauId) {
        Long c = jdbcTemplate.queryForObject(
                "select count(*) from chien_dich where yeu_cau_id = ?",
                Long.class,
                yeuCauId
        );
        return c != null && c > 0;
    }

    public boolean publicSlugExists(String publicSlug) {
        Long c = jdbcTemplate.queryForObject(
                "select count(*) from chien_dich where public_slug = ?",
                Long.class,
                publicSlug
        );
        return c != null && c > 0;
    }

    public void insertChienDichReady(
            UUID campaignId,
            UUID yeuCauId,
            String name,
            String description,
            String publicSlug
    ) {
        jdbcTemplate.update(
                """
                        insert into chien_dich(
                            id, yeu_cau_id, name, description, public_slug,
                            status, created_at, updated_at
                        ) values (
                            ?, ?, ?, ?, ?,
                            cast(? as chien_dich_status), now(), now()
                        )
                        """,
                campaignId,
                yeuCauId,
                name,
                description,
                publicSlug,
                "READY"
        );
    }

    public CampaignKpiCounts queryKpiCounts() {
        return jdbcTemplate.queryForObject(
                """
                        select
                          count(*)::bigint as total,
                          count(*) filter (where status in ('DRAFT','READY'))::bigint as pending,
                          count(*) filter (where status in ('FUNDRAISING_OPEN','FUNDRAISING_CLOSED','OPERATING'))::bigint as active,
                          count(*) filter (where status in ('CLOSED','ARCHIVED'))::bigint as ended
                        from chien_dich
                        """,
                (rs, __) -> new CampaignKpiCounts(
                        rs.getLong("total"),
                        rs.getLong("pending"),
                        rs.getLong("active"),
                        rs.getLong("ended")
                )
        );
    }

    public static String buildPublicSlug(String title, UUID campaignId) {
        String base = java.text.Normalizer.normalize(title == null ? "" : title, java.text.Normalizer.Form.NFD)
                .replaceAll("\\p{M}+", "");
        String slug = base.toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("(^-|-$)", "");
        if (slug.length() > 72) {
            slug = slug.substring(0, 72).replaceAll("-$", "");
        }
        if (slug.isEmpty()) {
            slug = "chien-dich";
        }
        String suffix = campaignId.toString().replace("-", "").substring(0, 8);
        slug = slug + "-" + suffix;
        if (slug.length() > 120) {
            return slug.substring(0, 120);
        }
        return slug;
    }
}
