package com.example.cuutro_backend.repositories;

import java.sql.Timestamp;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

import com.example.cuutro_backend.dtos.admin.campaigns.AdminCampaignDtos;
import com.example.cuutro_backend.dtos.admin.campaigns.AdminCampaignDtos.CampaignCore;

import lombok.RequiredArgsConstructor;

@Repository
@RequiredArgsConstructor
public class AdminCampaignJdbcRepository {
    private final JdbcTemplate jdbcTemplate;

    private static Instant ts(Timestamp t) {
        return t == null ? null : t.toInstant();
    }

    public Optional<CampaignCore> findCampaignCore(UUID campaignId) {
        String sql = """
                select
                  c.id,
                  c.name,
                  c.description,
                  c.public_slug,
                  cast(c.status as text) as status,
                  c.fundraising_start_at,
                  c.fundraising_end_at,
                  coalesce(cover_cd.file_url, cover_yc.file_url) as cover_url,
                  coalesce((
                    select sum(coalesce(n.required_amount, n.required_qty * n.estimated_unit_value, 0))
                    from nhu_cau n
                    where n.chien_dich_id = c.id
                  ), 0) as target_amount,
                  dm_primary.id as primary_category_id,
                  coalesce((
                    select count(*)::int
                    from chien_dich_diem_tap_ket x
                    where x.chien_dich_id = c.id
                  ), 0) as staging_cnt,
                  coalesce((
                    select count(*)::int from diem_cuu_tro d where d.chien_dich_id = c.id
                  ), 0) as relief_cnt,
                  coalesce((
                    select string_agg(dm.name, ', ' order by cdm.is_primary desc, dm.sort_order, dm.name)
                    from chien_dich_danh_muc cdm
                    join danh_muc dm on dm.id = cdm.danh_muc_id
                    where cdm.chien_dich_id = c.id
                  ), '') as category_label,
                  coalesce(y.address_text, '') as area_label
                from chien_dich c
                left join yeu_cau y on y.id = c.yeu_cau_id
                left join lateral (
                  select dm.id, dm.name
                  from chien_dich_danh_muc cdm
                  join danh_muc dm on dm.id = cdm.danh_muc_id
                  where cdm.chien_dich_id = c.id
                  order by cdm.is_primary desc, dm.sort_order, dm.name
                  limit 1
                ) dm_primary on true
                left join lateral (
                  select a.file_url
                  from entity_attachment ea
                  join attachment a on a.id = ea.attachment_id
                  where ea.entity_type = 'chien_dich'
                    and ea.entity_id = c.id
                    and coalesce(a.mime_type, '') ilike 'image/%'
                  order by ea.created_at desc
                  limit 1
                ) cover_cd on true
                left join lateral (
                  select a.file_url
                  from entity_attachment ea
                  join attachment a on a.id = ea.attachment_id
                  where ea.entity_type = 'yeu_cau'
                    and ea.entity_id = c.yeu_cau_id
                    and coalesce(a.mime_type, '') ilike 'image/%'
                  order by ea.created_at desc
                  limit 1
                ) cover_yc on true
                where c.id = ?
                """;
        List<CampaignCore> rows = jdbcTemplate.query(sql, campaignCoreMapper(), campaignId);
        return rows.isEmpty() ? Optional.empty() : Optional.of(rows.get(0));
    }

    private RowMapper<CampaignCore> campaignCoreMapper() {
        return (rs, __) -> new CampaignCore(
                rs.getObject("id", UUID.class),
                rs.getString("name"),
                rs.getString("description"),
                rs.getString("public_slug"),
                rs.getString("status"),
                ts(rs.getTimestamp("fundraising_start_at")),
                ts(rs.getTimestamp("fundraising_end_at")),
                rs.getString("cover_url"),
                rs.getBigDecimal("target_amount"),
                rs.getObject("primary_category_id", UUID.class),
                rs.getInt("staging_cnt"),
                rs.getInt("relief_cnt"),
                rs.getString("category_label"),
                rs.getString("area_label")
        );
    }

    public List<AdminCampaignDtos.CategoryOption> listCategoryOptions() {
        return jdbcTemplate.query("""
                select id, name
                from danh_muc
                where is_active = true
                order by sort_order asc, name asc
                """, (rs, __) -> new AdminCampaignDtos.CategoryOption(
                rs.getObject("id", UUID.class),
                rs.getString("name")
        ));
    }

    public void setPrimaryCategory(UUID campaignId, UUID categoryId) {
        jdbcTemplate.update("delete from chien_dich_danh_muc where chien_dich_id = ?", campaignId);
        if (categoryId == null) return;
        jdbcTemplate.update("""
                insert into chien_dich_danh_muc(chien_dich_id, danh_muc_id, is_primary, created_at)
                values (?, ?, true, now())
                on conflict (chien_dich_id, danh_muc_id) do update
                  set is_primary = excluded.is_primary
                """, campaignId, categoryId);
    }

    public List<AdminCampaignDtos.CampaignNeedRow> listCampaignNeeds(UUID campaignId) {
        return jdbcTemplate.query("""
                select
                  n.id,
                  cast(n.kind as text) as kind,
                  coalesce(v.name, n.ten_tu_do, 'Nhu cầu') as name,
                  coalesce(n.unit, '') as unit,
                  n.required_qty,
                  n.required_amount,
                  n.priority,
                  cast(n.status as text) as status
                from nhu_cau n
                left join vat_pham v on v.id = n.vat_pham_id
                where n.chien_dich_id = ?
                order by n.priority asc, n.created_at asc
                """, (rs, __) -> new AdminCampaignDtos.CampaignNeedRow(
                rs.getObject("id", UUID.class),
                rs.getString("kind"),
                rs.getString("name"),
                rs.getString("unit"),
                rs.getBigDecimal("required_qty"),
                rs.getBigDecimal("required_amount"),
                rs.getObject("priority") == null ? null : rs.getInt("priority"),
                rs.getString("status")
        ), campaignId);
    }

    public UUID createCampaignNeed(UUID campaignId, AdminCampaignDtos.CampaignNeedUpsertRequest req) {
        UUID id = UUID.randomUUID();
        jdbcTemplate.update("""
                insert into nhu_cau(
                  id, chien_dich_id, kind, ten_tu_do, unit,
                  required_qty, required_amount, estimated_unit_value,
                  allow_partial, allow_cash_equivalent, allow_substitution, return_required,
                  priority, status, created_at
                ) values (
                  ?, ?, cast(? as need_kind), ?, ?,
                  ?, ?, null,
                  true, false, false, false,
                  ?, 'OPEN'::need_status, now()
                )
                """,
                id,
                campaignId,
                req.kind(),
                req.name(),
                req.unit(),
                req.requiredQty(),
                req.requiredAmount(),
                req.priority() == null ? 3 : req.priority()
        );
        return id;
    }

    public int updateCampaignNeed(UUID needId, UUID campaignId, AdminCampaignDtos.CampaignNeedUpsertRequest req) {
        return jdbcTemplate.update("""
                update nhu_cau
                set kind = cast(? as need_kind),
                    ten_tu_do = ?,
                    unit = ?,
                    required_qty = ?,
                    required_amount = ?,
                    priority = ?
                where id = ?
                  and chien_dich_id = ?
                """,
                req.kind(),
                req.name(),
                req.unit(),
                req.requiredQty(),
                req.requiredAmount(),
                req.priority() == null ? 3 : req.priority(),
                needId,
                campaignId
        );
    }

    public int deleteCampaignNeed(UUID needId, UUID campaignId) {
        return jdbcTemplate.update("""
                delete from nhu_cau
                where id = ?
                  and chien_dich_id = ?
                """, needId, campaignId);
    }

    public List<AdminCampaignDtos.RequestNeedRow> listRequestNeeds(UUID yeuCauId) {
        return jdbcTemplate.query("""
                select
                  n.id,
                  cast(n.kind as text) as kind,
                  coalesce(v.name, n.ten_tu_do, 'Nhu cầu') as name,
                  coalesce(n.unit, '') as unit,
                  n.qty,
                  n.amount,
                  coalesce(n.note, '') as note
                from yeu_cau_nhu_cau n
                left join vat_pham v on v.id = n.vat_pham_id
                where n.yeu_cau_id = ?
                order by n.kind, n.ten_tu_do nulls last, v.name nulls last
                """, (rs, __) -> new AdminCampaignDtos.RequestNeedRow(
                rs.getObject("id", UUID.class),
                rs.getString("kind"),
                rs.getString("name"),
                rs.getString("unit"),
                rs.getBigDecimal("qty"),
                rs.getBigDecimal("amount"),
                rs.getString("note")
        ), yeuCauId);
    }

    public long countRequestNeeds(UUID yeuCauId) {
        Long c = jdbcTemplate.queryForObject(
                "select count(*) from yeu_cau_nhu_cau where yeu_cau_id = ?",
                Long.class,
                yeuCauId
        );
        return c == null ? 0 : c;
    }

    public List<AdminCampaignDtos.NeedLine> findTopRequestNeeds(UUID yeuCauId, int limit) {
        String sql = """
                select
                  n.id,
                  coalesce(v.name, n.ten_tu_do, 'Nhu cầu') as name,
                  n.unit,
                  n.amount as required_amount,
                  n.qty as required_qty,
                  cast(n.kind as text) as kind
                from yeu_cau_nhu_cau n
                left join vat_pham v on v.id = n.vat_pham_id
                where n.yeu_cau_id = ?
                order by n.kind, n.ten_tu_do nulls last, v.name nulls last
                limit ?
                """;
        return jdbcTemplate.query(
                sql,
                (rs, __) -> new AdminCampaignDtos.NeedLine(
                        rs.getObject("id", UUID.class),
                        rs.getString("name"),
                        rs.getString("unit"),
                        rs.getBigDecimal("required_amount"),
                        rs.getBigDecimal("required_qty"),
                        rs.getString("kind")
                ),
                yeuCauId,
                limit
        );
    }

    public UUID createRequestNeed(UUID yeuCauId, AdminCampaignDtos.RequestNeedUpsertRequest req) {
        UUID id = UUID.randomUUID();
        jdbcTemplate.update("""
                insert into yeu_cau_nhu_cau(id, yeu_cau_id, kind, vat_pham_id, ten_tu_do, unit, qty, amount, note)
                values (?, ?, cast(? as need_kind), null, ?, ?, ?, ?, ?)
                """,
                id,
                yeuCauId,
                req.kind(),
                req.name(),
                req.unit(),
                req.qty(),
                req.amount(),
                req.note() == null ? "" : req.note()
        );
        return id;
    }

    public int updateRequestNeed(UUID needId, UUID yeuCauId, AdminCampaignDtos.RequestNeedUpsertRequest req) {
        return jdbcTemplate.update("""
                update yeu_cau_nhu_cau
                set kind = cast(? as need_kind),
                    ten_tu_do = ?,
                    unit = ?,
                    qty = ?,
                    amount = ?,
                    note = ?
                where id = ?
                  and yeu_cau_id = ?
                """,
                req.kind(),
                req.name(),
                req.unit(),
                req.qty(),
                req.amount(),
                req.note() == null ? "" : req.note(),
                needId,
                yeuCauId
        );
    }

    public int deleteRequestNeed(UUID needId, UUID yeuCauId) {
        return jdbcTemplate.update("""
                delete from yeu_cau_nhu_cau
                where id = ?
                  and yeu_cau_id = ?
                """, needId, yeuCauId);
    }

    public long countCampaignNeeds(UUID campaignId) {
        Long c = jdbcTemplate.queryForObject(
                "select count(*) from nhu_cau where chien_dich_id = ?",
                Long.class,
                campaignId
        );
        return c == null ? 0 : c;
    }

    /**
     * Đồng bộ nhu_cau từ yeu_cau_nhu_cau khi chiến dịch chưa có hạng mục công khai
     * (tránh ghi đè ID đã có đóng góp gắn vào nhu_cau).
     */
    public boolean syncCampaignNeedsFromRequestIfEmpty(UUID campaignId) {
        Optional<UUID> yeuCauId = findYeuCauId(campaignId);
        if (yeuCauId.isEmpty()) {
            return false;
        }
        if (countCampaignNeeds(campaignId) > 0) {
            return false;
        }
        if (countRequestNeeds(yeuCauId.get()) <= 0) {
            return false;
        }
        replaceCampaignNeedsFromRequest(campaignId, yeuCauId.get());
        return true;
    }

    public void replaceCampaignNeedsFromRequest(UUID campaignId, UUID yeuCauId) {
        jdbcTemplate.update("delete from nhu_cau where chien_dich_id = ?", campaignId);
        jdbcTemplate.update("""
                insert into nhu_cau(
                  id, chien_dich_id, kind, vat_pham_id, ten_tu_do, unit,
                  required_qty, required_amount, estimated_unit_value,
                  allow_partial, allow_cash_equivalent, allow_substitution, return_required,
                  priority, status, created_at
                )
                select
                  gen_random_uuid(),
                  ?,
                  n.kind,
                  n.vat_pham_id,
                  n.ten_tu_do,
                  case when n.kind = 'CASH'::need_kind then 'đ' else n.unit end as unit,
                  case when n.kind = 'CASH'::need_kind then null else n.qty end as required_qty,
                  case
                    when n.kind = 'CASH'::need_kind then n.amount
                    when n.amount is not null and (n.qty is null or n.qty <= 0) then n.amount
                    else null
                  end as required_amount,
                  case
                    when n.kind = 'CASH'::need_kind then null
                    when n.qty is not null and n.qty > 0 and n.amount is not null
                      then round(n.amount / n.qty, 2)
                    else vp.default_estimated_value
                  end as estimated_unit_value,
                  true, false, false, false,
                  3,
                  'OPEN'::need_status,
                  now()
                from yeu_cau_nhu_cau n
                left join vat_pham vp on vp.id = n.vat_pham_id
                where n.yeu_cau_id = ?
                """, campaignId, yeuCauId);
        backfillNeedUnitValues(campaignId);
    }

    /**
     * Gán đơn giá quy đổi cho hiện vật (từ tổng/qty hoặc danh mục vật phẩm) để tổng mục tiêu gồm cả tiền lẫn hiện vật.
     */
    public void backfillNeedUnitValues(UUID campaignId) {
        jdbcTemplate.update("""
                update nhu_cau n
                set estimated_unit_value = round(n.required_amount / nullif(n.required_qty, 0), 2)
                where n.chien_dich_id = ?
                  and n.kind <> 'CASH'::need_kind
                  and coalesce(n.estimated_unit_value, 0) = 0
                  and n.required_qty is not null
                  and n.required_qty > 0
                  and n.required_amount is not null
                  and n.required_amount > 0
                """, campaignId);
        jdbcTemplate.update("""
                update nhu_cau n
                set estimated_unit_value = vp.default_estimated_value
                from vat_pham vp
                where n.chien_dich_id = ?
                  and n.kind <> 'CASH'::need_kind
                  and coalesce(n.estimated_unit_value, 0) = 0
                  and n.vat_pham_id = vp.id
                  and vp.default_estimated_value is not null
                  and vp.default_estimated_value > 0
                """, campaignId);
    }

    public Optional<UUID> findYeuCauId(UUID campaignId) {
        List<UUID> rows = jdbcTemplate.query(
                "select yeu_cau_id from chien_dich where id = ?",
                (rs, __) -> rs.getObject("yeu_cau_id", UUID.class),
                campaignId
        );
        return rows.isEmpty() ? Optional.empty() : Optional.ofNullable(rows.get(0));
    }

    public List<AdminCampaignDtos.StagingPointOption> listCampaignStagingPoints(UUID campaignId) {
        return jdbcTemplate.query("""
                select
                  dt.id,
                  dt.name,
                  coalesce(dt.address_text, '') as address_text,
                  cd_dtk.chien_dich_id,
                  coalesce(c.name, '') as campaign_name
                from diem_tap_ket dt
                join chien_dich_diem_tap_ket cd_dtk on cd_dtk.diem_tap_ket_id = dt.id
                left join chien_dich c on c.id = cd_dtk.chien_dich_id
                where cd_dtk.chien_dich_id = ?
                order by dt.name asc
                """, (rs, __) -> new AdminCampaignDtos.StagingPointOption(
                rs.getObject("id", UUID.class),
                rs.getString("name"),
                rs.getString("address_text"),
                rs.getObject("chien_dich_id", UUID.class),
                rs.getString("campaign_name"),
                true
        ), campaignId);
    }

    public List<AdminCampaignDtos.StagingPointOption> listStagingPointOptionsForCampaign(UUID campaignId) {
        return jdbcTemplate.query("""
                select
                  dt.id,
                  dt.name,
                  coalesce(dt.address_text, '') as address_text,
                  dt.chien_dich_id as legacy_campaign_id,
                  coalesce(c_legacy.name, '') as legacy_campaign_name,
                  exists(
                    select 1
                    from chien_dich_diem_tap_ket x
                    where x.chien_dich_id = ?
                      and x.diem_tap_ket_id = dt.id
                  ) as assigned_to_this_campaign,
                  coalesce((
                    select string_agg(c2.name, ', ' order by c2.name)
                    from chien_dich_diem_tap_ket z
                    join chien_dich c2 on c2.id = z.chien_dich_id
                    where z.diem_tap_ket_id = dt.id
                  ), '') as campaign_names
                from diem_tap_ket dt
                left join chien_dich c_legacy on c_legacy.id = dt.chien_dich_id
                order by dt.name asc
                """, (rs, __) -> {
            UUID legacy = rs.getObject("legacy_campaign_id", UUID.class);
            boolean assigned = rs.getBoolean("assigned_to_this_campaign");
            String campaignNames = rs.getString("campaign_names");
            String legacyName = rs.getString("legacy_campaign_name");
            String label = campaignNames != null && !campaignNames.isBlank()
                    ? campaignNames
                    : legacyName;
            return new AdminCampaignDtos.StagingPointOption(
                    rs.getObject("id", UUID.class),
                    rs.getString("name"),
                    rs.getString("address_text"),
                    legacy,
                    label,
                    assigned
            );
        }, campaignId);
    }

    public int linkStagingPointToCampaign(UUID stagingPointId, UUID campaignId) {
        return jdbcTemplate.update("""
                insert into chien_dich_diem_tap_ket(chien_dich_id, diem_tap_ket_id, created_at)
                values (?, ?, now())
                on conflict do nothing
                """, campaignId, stagingPointId);
    }

    public int forceReassignStagingPointToCampaign(UUID stagingPointId, UUID campaignId) {
        // legacy no-op for many-to-many; keep behavior as normal link
        return linkStagingPointToCampaign(stagingPointId, campaignId);
    }

    public int unlinkStagingPointFromCampaign(UUID stagingPointId, UUID campaignId) {
        return jdbcTemplate.update("""
                delete from chien_dich_diem_tap_ket
                where chien_dich_id = ?
                  and diem_tap_ket_id = ?
                """, campaignId, stagingPointId);
    }

    public UUID insertEntityAttachment(String entityType, UUID entityId, UUID attachmentId) {
        return jdbcTemplate.queryForObject("""
                insert into entity_attachment(id, entity_type, entity_id, attachment_id, created_at)
                values (gen_random_uuid(), ?, ?, ?, now())
                returning id
                """, UUID.class, entityType, entityId, attachmentId);
    }

    public int deleteEntityAttachments(String entityType, UUID entityId) {
        return jdbcTemplate.update("""
                delete from entity_attachment
                where entity_type = ? and entity_id = ?
                """, entityType, entityId);
    }

    public Optional<AdminCampaignDtos.YeuCauBlock> findYeuCauBlock(UUID yeuCauId) {
        String sql = """
                select
                  y.id,
                  coalesce(u.full_name, y.contact_name, '') as requester_display,
                  coalesce(u.email::text, '') as requester_email,
                  coalesce(y.contact_phone, '') as contact_phone,
                  coalesce(y.address_text, '') as address_text,
                  y.lat as lat,
                  y.lng as lng
                from yeu_cau y
                left join users u on u.id = y.requester_user_id
                where y.id = ?
                """;
        List<AdminCampaignDtos.YeuCauBlock> rows = jdbcTemplate.query(sql, (rs, __) -> {
            UUID id = rs.getObject("id", UUID.class);
            String shortId = id != null ? id.toString().replace("-", "").substring(0, 8) : "";
            String requester = rs.getString("requester_display");
            String email = rs.getString("requester_email");
            String phone = rs.getString("contact_phone");
            String addr = rs.getString("address_text");
            var lat = rs.getBigDecimal("lat");
            var lng = rs.getBigDecimal("lng");
            StringBuilder sb = new StringBuilder();
            if (requester != null && !requester.isBlank()) {
                sb.append(requester);
            }
            if (email != null && !email.isBlank()) {
                if (sb.length() > 0) sb.append(" · ");
                sb.append(email);
            }
            if (phone != null && !phone.isBlank()) {
                if (sb.length() > 0) sb.append(" · ");
                sb.append(phone);
            }
            if (addr != null && !addr.isBlank()) {
                if (sb.length() > 0) sb.append(" · ");
                sb.append(addr);
            }
            String contactLine = sb.toString();
            return new AdminCampaignDtos.YeuCauBlock(id, shortId, contactLine, requester, lat, lng);
        }, yeuCauId);
        return rows.isEmpty() ? Optional.empty() : Optional.of(rows.get(0));
    }

    public List<AdminCampaignDtos.NeedLine> findTopOpenNeeds(UUID campaignId, int limit) {
        String sql = """
                select
                  n.id,
                  coalesce(v.name, n.ten_tu_do, 'Nhu cầu') as name,
                  n.unit,
                  n.required_amount,
                  n.required_qty,
                  cast(n.kind as text) as kind
                from nhu_cau n
                left join vat_pham v on v.id = n.vat_pham_id
                where n.chien_dich_id = ?
                  and n.status = 'OPEN'
                order by n.priority asc, n.created_at asc
                limit ?
                """;
        return jdbcTemplate.query(
                sql,
                (rs, __) -> new AdminCampaignDtos.NeedLine(
                        rs.getObject("id", UUID.class),
                        rs.getString("name"),
                        rs.getString("unit"),
                        rs.getBigDecimal("required_amount"),
                        rs.getBigDecimal("required_qty"),
                        rs.getString("kind")
                ),
                campaignId,
                limit
        );
    }

    public long countOpenNeeds(UUID campaignId) {
        Long c = jdbcTemplate.queryForObject(
                "select count(*) from nhu_cau where chien_dich_id = ? and status = 'OPEN'",
                Long.class,
                campaignId
        );
        return c == null ? 0 : c;
    }

    public List<AdminCampaignDtos.TeamMember> findTeamMembers(UUID campaignId) {
        String sql = """
                select
                  u.id as user_id,
                  u.full_name,
                  coalesce(u.email::text, '') as email,
                  cur.role_code,
                  coalesce(cr.name, cur.role_code) as role_name
                from chien_dich_user_role cur
                join users u on u.id = cur.user_id
                left join campaign_role cr on cr.code = cur.role_code
                where cur.chien_dich_id = ?
                order by u.full_name asc
                """;
        return jdbcTemplate.query(
                sql,
                (rs, __) -> new AdminCampaignDtos.TeamMember(
                        rs.getObject("user_id", UUID.class),
                        rs.getString("full_name"),
                        rs.getString("email"),
                        rs.getString("role_code"),
                        rs.getString("role_name")
                ),
                campaignId
        );
    }

    public long countTeamMembers(UUID campaignId) {
        Long c = jdbcTemplate.queryForObject(
                "select count(*) from chien_dich_user_role where chien_dich_id = ?",
                Long.class,
                campaignId
        );
        return c == null ? 0 : c;
    }

    /** Đếm số điểm tập kết của chiến dịch đã có volunteer phụ trách (contact_name). */
    public long countStagingPointVolunteers(UUID campaignId) {
        Long c = jdbcTemplate.queryForObject("""
                select count(*)
                from diem_tap_ket dt
                join chien_dich_diem_tap_ket x on x.diem_tap_ket_id = dt.id
                where x.chien_dich_id = ?
                  and coalesce(trim(dt.contact_name), '') <> ''
                """, Long.class, campaignId);
        return c == null ? 0 : c;
    }

    public Optional<AdminCampaignDtos.LastOpenNotification> findLastOpenNotification(UUID campaignId) {
        String sql = """
                select
                  n.id,
                  cast(n.status as text) as status,
                  n.triggered_at,
                  n.recipient_count,
                  n.success_count,
                  n.failed_count
                from campaign_open_notification n
                where n.chien_dich_id = ?
                order by n.triggered_at desc
                limit 1
                """;
        List<AdminCampaignDtos.LastOpenNotification> rows = jdbcTemplate.query(
                sql,
                (rs, __) -> new AdminCampaignDtos.LastOpenNotification(
                        rs.getObject("id", UUID.class),
                        rs.getString("status"),
                        ts(rs.getTimestamp("triggered_at")),
                        rs.getObject("recipient_count") == null ? null : rs.getInt("recipient_count"),
                        rs.getObject("success_count") == null ? null : rs.getInt("success_count"),
                        rs.getObject("failed_count") == null ? null : rs.getInt("failed_count")
                ),
                campaignId
        );
        return rows.isEmpty() ? Optional.empty() : Optional.of(rows.get(0));
    }

    public List<AdminCampaignDtos.MailRecipient> findMailRecipients(UUID campaignId) {
        String sql = """
                select
                  u.id as user_id,
                  u.full_name,
                  coalesce(u.email::text, '') as email,
                  cast(ur.role as text) as account_role,
                  exists(
                    select 1 from chien_dich_user_role cur
                    where cur.chien_dich_id = ? and cur.user_id = u.id
                  ) as assigned_to_campaign,
                  null::float8 as lat,
                  null::float8 as lng,
                  ''::text as address_hint
                from users u
                join user_account_role ur on ur.user_id = u.id
                where u.status = 'ACTIVE'
                  and u.email is not null
                order by u.full_name asc
                """;
        return jdbcTemplate.query(
                sql,
                (rs, __) -> new AdminCampaignDtos.MailRecipient(
                        rs.getObject("user_id", UUID.class),
                        rs.getString("full_name"),
                        rs.getString("email"),
                        rs.getString("account_role"),
                        rs.getBoolean("assigned_to_campaign"),
                        (Double) rs.getObject("lat"),
                        (Double) rs.getObject("lng"),
                        rs.getString("address_hint")
                ),
                campaignId
        );
    }

    public int updateCampaignFields(
            UUID campaignId,
            String name,
            String description,
            String publicSlug,
            String status,
            Instant fundraisingStartAt,
            Instant fundraisingEndAt
    ) {
        return jdbcTemplate.update(
                """
                        update chien_dich set
                          name = coalesce(?, name),
                          description = coalesce(?, description),
                          public_slug = coalesce(?, public_slug),
                          status = coalesce(cast(? as chien_dich_status), status),
                          fundraising_start_at = coalesce(?, fundraising_start_at),
                          fundraising_end_at = coalesce(?, fundraising_end_at),
                          updated_at = now()
                        where id = ?
                        """,
                name,
                description,
                publicSlug,
                status,
                fundraisingStartAt == null ? null : Timestamp.from(fundraisingStartAt),
                fundraisingEndAt == null ? null : Timestamp.from(fundraisingEndAt),
                campaignId
        );
    }

    public int deleteCampaign(UUID campaignId) {
        return jdbcTemplate.update("delete from chien_dich where id = ?", campaignId);
    }

    public int transitionCampaignToFundraisingOpen(UUID campaignId, UUID openedByAdmin) {
        return jdbcTemplate.update(
                """
                        update chien_dich set
                          status = 'FUNDRAISING_OPEN'::chien_dich_status,
                          opened_by_admin = ?,
                          opened_at = now(),
                          updated_at = now()
                        where id = ?
                          and status = 'READY'::chien_dich_status
                        """,
                openedByAdmin,
                campaignId
        );
    }

    public Optional<String> findCampaignStatus(UUID campaignId) {
        List<String> rows = jdbcTemplate.query(
                "select cast(status as text) from chien_dich where id = ?",
                (rs, __) -> rs.getString(1),
                campaignId
        );
        return rows.isEmpty() ? Optional.empty() : Optional.ofNullable(rows.get(0));
    }

    public Optional<Instant> findOpenedAt(UUID campaignId) {
        List<Instant> rows = jdbcTemplate.query(
                "select opened_at from chien_dich where id = ?",
                (rs, __) -> ts(rs.getTimestamp(1)),
                campaignId
        );
        return rows.isEmpty() ? Optional.empty() : Optional.ofNullable(rows.get(0));
    }

    public UUID insertAttachment(UUID uploaderId, String fileUrl, String mimeType, long size, String ext) {
        UUID id = UUID.randomUUID();
        jdbcTemplate.update(
                """
                        insert into attachment(
                          id, uploader_user_id, file_url, mime_type, file_size, checksum,
                          is_public, created_at, file_ext, attachment_type
                        ) values (?, ?, ?, ?, ?, ?, false, now(), ?, 'SIGNATURE')
                        """,
                id,
                uploaderId,
                fileUrl,
                mimeType,
                size,
                "na",
                ext
        );
        return id;
    }

    public UUID insertCampaignOpenNotification(
            UUID id,
            UUID campaignId,
            UUID triggeredBy,
            String status,
            String subject,
            String bodyHtml,
            String bodyText,
            String customMessage,
            int recipientCount,
            int successCount,
            int failedCount,
            boolean sendTestToSelf,
            boolean includeSignedPdf,
            String signatureMode,
            UUID signerUserId,
            String signerName,
            String signerRole,
            Instant signedAt,
            UUID signedAttachmentId,
            String verifyToken,
            String documentHash,
            String payloadJson
    ) {
        jdbcTemplate.update(
                """
                        insert into campaign_open_notification(
                          id, chien_dich_id, triggered_by_admin, triggered_at, event_type, status,
                          subject, body_html, body_text, custom_message,
                          recipient_count, success_count, failed_count,
                          send_test_to_self, include_signed_pdf, signature_mode,
                          signer_user_id, signer_name, signer_role, signed_at, signed_attachment_id,
                          verify_token, document_hash, payload_snapshot,
                          created_at, updated_at
                        ) values (
                          ?, ?, ?, now(), 'CAMPAIGN_OPENED', cast(? as campaign_open_notify_status),
                          ?, ?, ?, ?,
                          ?, ?, ?,
                          ?, ?, cast(? as signature_mode),
                          ?, ?, ?, ?, ?,
                          ?, ?, ?::jsonb,
                          now(), now()
                        )
                        """,
                id,
                campaignId,
                triggeredBy,
                status,
                subject,
                bodyHtml,
                bodyText,
                customMessage,
                recipientCount,
                successCount,
                failedCount,
                sendTestToSelf,
                includeSignedPdf,
                signatureMode,
                signerUserId,
                signerName,
                signerRole,
                signedAt == null ? null : Timestamp.from(signedAt),
                signedAttachmentId,
                verifyToken,
                documentHash,
                payloadJson
        );
        return id;
    }

    public void insertNotificationRecipient(
            UUID id,
            UUID notificationId,
            UUID userId,
            String email,
            String fullName,
            String recipientType,
            String deliveryStatus,
            String errorMessage,
            Timestamp sentAt,
            Timestamp failedAt
    ) {
        jdbcTemplate.update(
                """
                        insert into campaign_open_notification_recipient(
                          id, notification_id, user_id, email, full_name, recipient_type,
                          is_to, delivery_status, error_message, sent_at, failed_at, created_at
                        ) values (
                          ?, ?, ?, ?::citext, ?, ?,
                          true, cast(? as email_delivery_status), ?, ?, ?, now()
                        )
                        """,
                id,
                notificationId,
                userId,
                email,
                fullName,
                recipientType,
                deliveryStatus,
                errorMessage,
                sentAt,
                failedAt
        );
    }

    public void updateChienDichAfterNotification(
            UUID campaignId,
            UUID notificationId,
            String notificationStatus,
            Instant sentAt
    ) {
        jdbcTemplate.update(
                """
                        update chien_dich set
                          open_notification_sent_at = coalesce(?, open_notification_sent_at),
                          last_open_notification_id = ?,
                          last_open_notification_status = cast(? as campaign_open_notify_status),
                          updated_at = now()
                        where id = ?
                        """,
                sentAt == null ? null : Timestamp.from(sentAt),
                notificationId,
                notificationStatus,
                campaignId
        );
    }

    public void insertAuditLog(
            UUID actorId,
            UUID campaignId,
            String action,
            String afterJson
    ) {
        jdbcTemplate.update(
                """
                        insert into audit_log(id, entity_type, entity_id, action, actor_user_id, at_time, after_json)
                        values (gen_random_uuid(), 'chien_dich', ?, ?, ?, now(), ?::jsonb)
                        """,
                campaignId,
                action,
                actorId,
                afterJson
        );
    }

    public Optional<AdminCampaignDtos.MailRecipient> findUserRecipient(UUID userId) {
        String sql = """
                select
                  u.id as user_id,
                  u.full_name,
                  coalesce(u.email::text, '') as email,
                  cast(ur.role as text) as account_role
                from users u
                join user_account_role ur on ur.user_id = u.id
                where u.id = ? and u.status = 'ACTIVE'
                """;
        List<AdminCampaignDtos.MailRecipient> rows = jdbcTemplate.query(
                sql,
                (rs, __) -> new AdminCampaignDtos.MailRecipient(
                        rs.getObject("user_id", UUID.class),
                        rs.getString("full_name"),
                        rs.getString("email"),
                        rs.getString("account_role"),
                        false,
                        null,
                        null,
                        ""
                ),
                userId
        );
        return rows.isEmpty() ? Optional.empty() : Optional.of(rows.get(0));
    }
}
