package com.example.cuutro_backend.repositories.volunteer;

import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import com.example.cuutro_backend.dtos.tiepnhan.VolunteerReceiptDtos;

import lombok.RequiredArgsConstructor;

@Repository
@RequiredArgsConstructor
public class VolunteerReceiptJdbcRepository {
    private final JdbcTemplate jdbcTemplate;

    public List<VolunteerReceiptDtos.PointOption> findPointsForVolunteer(UUID userId) {
        List<Map<String, Object>> rows = jdbcTemplate.queryForList("""
                select dtk.id as point_id, dtk.name as point_name
                from diem_tap_ket dtk
                join users me on me.id = ?
                where regexp_replace(coalesce(dtk.contact_phone, ''), '[^0-9]', '', 'g')
                      = regexp_replace(coalesce(me.phone, ''), '[^0-9]', '', 'g')
                order by dtk.name asc
                """, userId);
        return rows.stream().map(r -> new VolunteerReceiptDtos.PointOption(
                (UUID) r.get("point_id"),
                String.valueOf(r.getOrDefault("point_name", "Điểm tập kết"))
        )).toList();
    }

    public List<VolunteerReceiptDtos.VatPhamOption> searchVatPham(String q, String kind, int size) {
        String qq = q == null ? "" : q.trim();
        String kindFilter = kind == null ? "" : kind.trim().toUpperCase(Locale.ROOT);
        if ("CASH".equals(kindFilter)) {
            return List.of();
        }
        int safeSize = Math.max(1, Math.min(50, size));
        return jdbcTemplate.query("""
                select vp.id as vat_pham_id,
                       coalesce(vp.code, '') as code,
                       vp.name as name,
                       cast(vp.kind_default as text) as kind_default,
                       coalesce(vp.unit_default, '') as unit_default
                from vat_pham vp
                where vp.is_active = true
                  and (? = '' or vp.name ilike ('%%' || ? || '%%') or coalesce(vp.code, '') ilike ('%%' || ? || '%%'))
                  and (
                    ? = ''
                    or (? = 'ITEM' and vp.kind_default = 'ITEM'::need_kind)
                    or (? = 'SERVICE' and vp.kind_default in ('SERVICE'::need_kind, 'ASSET'::need_kind, 'HUMAN'::need_kind))
                    or (? not in ('ITEM', 'SERVICE') and cast(vp.kind_default as text) = ?)
                  )
                order by vp.name asc
                limit ?
                """, (rs, __) -> new VolunteerReceiptDtos.VatPhamOption(
                rs.getObject("vat_pham_id", UUID.class),
                rs.getString("code"),
                rs.getString("name"),
                rs.getString("kind_default"),
                rs.getString("unit_default")
        ), qq, qq, qq, kindFilter, kindFilter, kindFilter, kindFilter, kindFilter, safeSize);
    }

    public List<VolunteerReceiptDtos.CampaignNeedOption> listCampaignNeeds(UUID campaignId) {
        return jdbcTemplate.query("""
                select
                  n.id as need_id,
                  cast(n.kind as text) as kind,
                  n.vat_pham_id as vat_pham_id,
                  coalesce(vp.name, n.ten_tu_do, 'Hạng mục') as name,
                  coalesce(n.unit, vp.unit_default, '') as unit,
                  coalesce(n.return_required, false) as return_required
                from nhu_cau n
                left join vat_pham vp on vp.id = n.vat_pham_id
                where n.chien_dich_id = ?
                  and cast(n.status as text) = 'OPEN'
                order by n.priority asc, name asc
                """, (rs, __) -> new VolunteerReceiptDtos.CampaignNeedOption(
                rs.getObject("need_id", UUID.class),
                rs.getString("kind"),
                rs.getObject("vat_pham_id", UUID.class),
                rs.getString("name"),
                rs.getString("unit"),
                rs.getBoolean("return_required")
        ), campaignId);
    }

    public boolean canVolunteerCreateReceiptAtPoint(UUID userId, UUID pointId) {
        Boolean ok = jdbcTemplate.queryForObject("""
                select exists(
                  select 1
                  from diem_tap_ket dtk
                  join users me on me.id = ?
                  where dtk.id = ?
                    and regexp_replace(coalesce(dtk.contact_phone, ''), '[^0-9]', '', 'g')
                        = regexp_replace(coalesce(me.phone, ''), '[^0-9]', '', 'g')
                )
                """, Boolean.class, userId, pointId);
        return ok != null && ok;
    }

    public UUID insertReceipt(
            UUID campaignId,
            UUID pointId,
            UUID receivedByUserId,
            java.time.OffsetDateTime receivedAt,
            String note
    ) {
        return jdbcTemplate.queryForObject("""
                insert into tiep_nhan(id, chien_dich_id, diem_tap_ket_id, received_by_user_id, received_at, status, note)
                values (gen_random_uuid(), ?, ?, ?, coalesce(?, now()), 'RECEIVED_PENDING_CONFIRM', ?)
                returning id
                """, UUID.class, campaignId, pointId, receivedByUserId, receivedAt, note);
    }

    public int insertReceiptItem(
            UUID receiptId,
            String kind,
            UUID vatPhamId,
            String name,
            String unit,
            Double receivedQty,
            String conditionNote,
            String mode,
            java.time.OffsetDateTime expectedReturnAt
    ) {
        String normalizedKind = kind == null ? "" : kind.trim().toUpperCase();
        return jdbcTemplate.update("""
                insert into tiep_nhan_item(id, tiep_nhan_id, kind, vat_pham_id, ten_tu_do, unit, received_qty, condition_note, mode, expected_return_at)
                values (gen_random_uuid(), ?, cast(? as need_kind), ?, ?, ?, ?, ?, cast(? as donation_mode), ?)
                """,
                receiptId,
                normalizedKind,
                vatPhamId,
                safeText(name),
                safeText(unit),
                receivedQty == null ? 0d : Math.max(0d, receivedQty),
                safeText(conditionNote),
                (mode == null ? "DONATE" : mode.trim().toUpperCase()),
                expectedReturnAt
        );
    }

    private static String safeText(String v) {
        if (v == null) return null;
        String s = v.trim();
        return s.isEmpty() ? null : s;
    }
}

