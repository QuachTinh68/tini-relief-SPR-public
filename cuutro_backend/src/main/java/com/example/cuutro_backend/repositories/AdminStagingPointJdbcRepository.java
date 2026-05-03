package com.example.cuutro_backend.repositories;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.UUID;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import com.example.cuutro_backend.dtos.admin.stagingpoints.AdminStagingPointDtos;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;

import lombok.RequiredArgsConstructor;

@Repository
@RequiredArgsConstructor
public class AdminStagingPointJdbcRepository {
    private static final ObjectMapper CAPACITY_JSON_MAPPER = new ObjectMapper();

    private final JdbcTemplate jdbcTemplate;

    /**
     * JSON text for {@code capacity_json} (single bind + {@code cast(? as jsonb)} avoids JDBC/type
     * issues with {@code jsonb_build_object('tons', ?, 'note', ?)} when {@code capacityTons} is null).
     */
    private static String toCapacityJsonb(AdminStagingPointDtos.UpsertRequest request) {
        try {
            BigDecimal tons = request.capacityTons() != null ? request.capacityTons() : BigDecimal.ZERO;
            String note = request.note() != null ? request.note() : "";
            ObjectNode node = CAPACITY_JSON_MAPPER.createObjectNode();
            node.put("tons", tons);
            node.put("note", note);
            return CAPACITY_JSON_MAPPER.writeValueAsString(node);
        } catch (Exception ex) {
            throw new IllegalStateException("Không tạo được capacity_json", ex);
        }
    }

    public AdminStagingPointDtos.Stats queryStats() {
        return jdbcTemplate.queryForObject("""
                with base as (
                    select dt.id,
                           case when exists(
                               select 1 from tiep_nhan tn
                               where tn.diem_tap_ket_id = dt.id
                                 and tn.received_at >= now() - interval '30 days'
                           ) then 'ACTIVE' else 'SETUP_PENDING' end as status
                    from diem_tap_ket dt
                )
                select count(*) as total_count,
                       count(*) filter (where status = 'ACTIVE') as active_count,
                       count(*) filter (where status = 'SETUP_PENDING') as setup_count
                from base
                """, (rs, __) -> new AdminStagingPointDtos.Stats(
                rs.getLong("total_count"),
                rs.getLong("active_count"),
                rs.getLong("setup_count")
        ));
    }

    public List<AdminStagingPointDtos.CampaignOption> queryCampaignOptions() {
        return jdbcTemplate.query("""
                select id, name from chien_dich order by name asc
                """, (rs, __) -> new AdminStagingPointDtos.CampaignOption(
                rs.getObject("id", UUID.class),
                rs.getString("name")
        ));
    }

    public List<AdminStagingPointDtos.ListItem> queryList(UUID campaignId, boolean unassigned, String q, int page, int size) {
        return jdbcTemplate.query("""
                with base as (
                    select dt.id,
                           dt.name,
                           coalesce(dt.address_text, '') as address_text,
                           dt.chien_dich_id,
                           coalesce(dt.contact_name, '') as volunteer_name,
                           coalesce(dt.contact_phone, '') as volunteer_phone,
                           max(tn.received_at) as last_received_at,
                           coalesce((
                               select count(distinct z.cid)
                               from (
                                   select tn2.chien_dich_id as cid
                                   from tiep_nhan tn2
                                   where tn2.diem_tap_ket_id = dt.id
                                     and tn2.chien_dich_id is not null
                                   union all
                                   select cdtk2.chien_dich_id as cid
                                   from chien_dich_diem_tap_ket cdtk2
                                   where cdtk2.diem_tap_ket_id = dt.id
                                     and cdtk2.chien_dich_id is not null
                                   union all
                                   select d.chien_dich_id as cid
                                   from diem_tap_ket d
                                   where d.id = dt.id
                                     and d.chien_dich_id is not null
                               ) z
                           ), 0)::int as campaign_count
                    from diem_tap_ket dt
                    left join tiep_nhan tn on tn.diem_tap_ket_id = dt.id
                    group by dt.id, dt.name, dt.address_text, dt.chien_dich_id, dt.contact_name, dt.contact_phone
                )
                select id, name, address_text, campaign_count, volunteer_name, volunteer_phone, last_received_at
                from base
                where (
                    (? = true and campaign_count = 0)
                    or (? = false and (
                        ?::uuid is null
                        or chien_dich_id = ?::uuid
                        or exists (
                            select 1 from chien_dich_diem_tap_ket cdtk
                            where cdtk.diem_tap_ket_id = base.id
                              and cdtk.chien_dich_id = ?::uuid
                        )
                        or exists (
                            select 1 from tiep_nhan tnx
                            where tnx.diem_tap_ket_id = base.id
                              and tnx.chien_dich_id = ?::uuid
                        )
                    ))
                  )
                  and (
                       ? = ''
                       or name ilike ('%' || ? || '%')
                       or address_text ilike ('%' || ? || '%')
                       or volunteer_name ilike ('%' || ? || '%')
                       or exists (
                            select 1 from tiep_nhan tns
                            join chien_dich c on c.id = tns.chien_dich_id
                            where tns.diem_tap_ket_id = base.id
                              and c.name ilike ('%' || ? || '%')
                       )
                       or exists (
                            select 1 from chien_dich_diem_tap_ket cdtk_s
                            join chien_dich c2 on c2.id = cdtk_s.chien_dich_id
                            where cdtk_s.diem_tap_ket_id = base.id
                              and c2.name ilike ('%' || ? || '%')
                       )
                       or exists (
                            select 1 from chien_dich cp
                            where cp.id = base.chien_dich_id
                              and cp.name ilike ('%' || ? || '%')
                       )
                  )
                order by last_received_at desc nulls last, name asc
                limit ? offset ?
                """, (rs, __) -> new AdminStagingPointDtos.ListItem(
                rs.getObject("id", UUID.class),
                rs.getString("name"),
                rs.getString("address_text"),
                rs.getInt("campaign_count"),
                rs.getString("volunteer_name"),
                rs.getString("volunteer_phone"),
                rs.getObject("last_received_at", OffsetDateTime.class)
        ), unassigned, unassigned, campaignId, campaignId, campaignId, campaignId, q, q, q, q, q, q, q, size, page * size);
    }

    public long countList(UUID campaignId, boolean unassigned, String q) {
        Long total = jdbcTemplate.queryForObject("""
                with base as (
                    select dt.id,
                           dt.name,
                           coalesce(dt.address_text, '') as address_text,
                           dt.chien_dich_id,
                           coalesce(dt.contact_name, '') as volunteer_name,
                           coalesce((
                               select count(distinct z.cid)
                               from (
                                   select tn2.chien_dich_id as cid
                                   from tiep_nhan tn2
                                   where tn2.diem_tap_ket_id = dt.id
                                     and tn2.chien_dich_id is not null
                                   union all
                                   select cdtk2.chien_dich_id as cid
                                   from chien_dich_diem_tap_ket cdtk2
                                   where cdtk2.diem_tap_ket_id = dt.id
                                     and cdtk2.chien_dich_id is not null
                                   union all
                                   select d.chien_dich_id as cid
                                   from diem_tap_ket d
                                   where d.id = dt.id
                                     and d.chien_dich_id is not null
                               ) z
                           ), 0)::int as campaign_count
                    from diem_tap_ket dt
                )
                select count(*) from base
                where (
                    (? = true and campaign_count = 0)
                    or (? = false and (
                        ?::uuid is null
                        or chien_dich_id = ?::uuid
                        or exists (
                            select 1 from chien_dich_diem_tap_ket cdtk
                            where cdtk.diem_tap_ket_id = base.id
                              and cdtk.chien_dich_id = ?::uuid
                        )
                        or exists (
                            select 1 from tiep_nhan tnx
                            where tnx.diem_tap_ket_id = base.id
                              and tnx.chien_dich_id = ?::uuid
                        )
                    ))
                  )
                  and (
                       ? = ''
                       or name ilike ('%' || ? || '%')
                       or address_text ilike ('%' || ? || '%')
                       or volunteer_name ilike ('%' || ? || '%')
                       or exists (
                            select 1 from tiep_nhan tns
                            join chien_dich c on c.id = tns.chien_dich_id
                            where tns.diem_tap_ket_id = base.id
                              and c.name ilike ('%' || ? || '%')
                       )
                       or exists (
                            select 1 from chien_dich_diem_tap_ket cdtk_s
                            join chien_dich c2 on c2.id = cdtk_s.chien_dich_id
                            where cdtk_s.diem_tap_ket_id = base.id
                              and c2.name ilike ('%' || ? || '%')
                       )
                       or exists (
                            select 1 from chien_dich cp
                            where cp.id = base.chien_dich_id
                              and cp.name ilike ('%' || ? || '%')
                       )
                  )
                """, Long.class, unassigned, unassigned, campaignId, campaignId, campaignId, campaignId, q, q, q, q, q, q, q);
        return total == null ? 0 : total;
    }

    public AdminStagingPointDtos.DetailResponse findDetail(UUID pointId) {
        List<AdminStagingPointDtos.DetailResponse> rows = jdbcTemplate.query("""
                select dt.id, dt.name, coalesce(dt.address_text, '') as address_text, dt.lat, dt.lng,
                       coalesce(dt.contact_name, '') as contact_name,
                       coalesce(dt.contact_phone, '') as contact_phone,
                       coalesce((dt.capacity_json->>'tons')::numeric, 0) as capacity_tons,
                       coalesce(dt.capacity_json->>'note', '') as note,
                       exists(select 1 from tiep_nhan tn where tn.diem_tap_ket_id = dt.id) as requires_volunteer
                from diem_tap_ket dt
                where dt.id = ?
                """, (rs, __) -> new AdminStagingPointDtos.DetailResponse(
                rs.getObject("id", UUID.class), rs.getString("name"), rs.getString("address_text"),
                rs.getBigDecimal("lat"), rs.getBigDecimal("lng"), rs.getString("contact_name"), rs.getString("contact_phone"),
                rs.getBigDecimal("capacity_tons"), rs.getString("note"), rs.getBoolean("requires_volunteer"),
                List.of(), List.of()
        ), pointId);
        if (rows.isEmpty()) return null;
        AdminStagingPointDtos.DetailResponse base = rows.get(0);
        return new AdminStagingPointDtos.DetailResponse(
                base.id(), base.name(), base.addressText(), base.lat(), base.lng(), base.contactName(), base.contactPhone(),
                base.capacityTons(), base.note(), base.requiresVolunteer(), queryCampaignLinks(pointId), queryStockItems(pointId)
        );
    }

    /** Điểm đã có ít nhất một phiếu tiếp nhận — coi là đã liên kết hoạt động với chiến dịch, bắt buộc volunteer khi cập nhật. */
    public boolean hasTiepNhan(UUID pointId) {
        Boolean v = jdbcTemplate.queryForObject(
                "select exists(select 1 from tiep_nhan tn where tn.diem_tap_ket_id = ?)",
                Boolean.class,
                pointId
        );
        return Boolean.TRUE.equals(v);
    }

    public List<AdminStagingPointDtos.CampaignLink> queryCampaignLinks(UUID pointId) {
        List<AdminStagingPointDtos.CampaignLink> links = jdbcTemplate.query("""
                with campaign_ids as (
                    select distinct tn.chien_dich_id as campaign_id
                    from tiep_nhan tn
                    where tn.diem_tap_ket_id = ?
                    union
                    select dt.chien_dich_id as campaign_id
                    from diem_tap_ket dt
                    where dt.id = ? and dt.chien_dich_id is not null
                )
                select c.id as campaign_id, c.name as campaign_name, cast(c.status as text) as campaign_status,
                       'warehouse_keeper' as role_code,
                       coalesce(sum(tni.received_qty) / 1000.0, 0) as allocation_tons
                from campaign_ids ci
                join chien_dich c on c.id = ci.campaign_id
                left join tiep_nhan tn on tn.diem_tap_ket_id = ? and tn.chien_dich_id = ci.campaign_id
                left join tiep_nhan_item tni on tni.tiep_nhan_id = tn.id
                group by c.id, c.name, c.status
                """, (rs, __) -> new AdminStagingPointDtos.CampaignLink(
                rs.getObject("campaign_id", UUID.class), rs.getString("campaign_name"), rs.getString("campaign_status"),
                rs.getString("role_code"), rs.getBigDecimal("allocation_tons"), 0
        ), pointId, pointId, pointId);
        BigDecimal total = links.stream().map(AdminStagingPointDtos.CampaignLink::allocationTons).reduce(BigDecimal.ZERO, BigDecimal::add);
        return links.stream().map(link -> new AdminStagingPointDtos.CampaignLink(
                link.campaignId(), link.campaignName(), link.campaignStatus(), link.roleCode(), link.allocationTons(),
                total.signum() == 0 ? 0 : link.allocationTons().multiply(BigDecimal.valueOf(100)).divide(total, 0, RoundingMode.HALF_UP).intValue()
        )).sorted(Comparator.comparing(AdminStagingPointDtos.CampaignLink::campaignName)).toList();
    }

    public List<AdminStagingPointDtos.StockItem> queryStockItems(UUID pointId) {
        record StockRow(
                UUID itemId,
                String itemName,
                String unit,
                UUID campaignId,
                String campaignName,
                BigDecimal qty
        ) {
        }

        List<StockRow> rows = jdbcTemplate.query("""
                select tk.vat_pham_id,
                       vp.name as item_name,
                       coalesce(vp.unit_default, 'đơn vị') as unit,
                       k.chien_dich_id as campaign_id,
                       coalesce(c.name, '') as campaign_name,
                       coalesce(sum(tk.qty), 0) as qty
                from kho k
                join ton_kho tk on tk.kho_id = k.id
                join vat_pham vp on vp.id = tk.vat_pham_id
                left join chien_dich c on c.id = k.chien_dich_id
                where k.diem_tap_ket_id = ?
                group by tk.vat_pham_id, vp.name, vp.unit_default, k.chien_dich_id, c.name
                order by vp.name asc, c.name asc
                """, (rs, __) -> new StockRow(
                rs.getObject("vat_pham_id", UUID.class),
                rs.getString("item_name"),
                rs.getString("unit"),
                rs.getObject("campaign_id", UUID.class),
                rs.getString("campaign_name"),
                rs.getBigDecimal("qty")
        ), pointId);

        var byItem = new java.util.LinkedHashMap<UUID, List<StockRow>>();
        rows.forEach(row -> byItem.computeIfAbsent(row.itemId(), __ -> new ArrayList<>()).add(row));

        List<AdminStagingPointDtos.StockItem> items = new ArrayList<>();
        for (var entry : byItem.entrySet()) {
            List<StockRow> group = entry.getValue();
            StockRow first = group.get(0);
            BigDecimal totalQty = group.stream().map(StockRow::qty).reduce(BigDecimal.ZERO, BigDecimal::add);
            List<AdminStagingPointDtos.StockAllocation> allocations = new ArrayList<>();
            for (StockRow row : group) {
                if (row.campaignId() == null) continue;
                int percent = totalQty.signum() == 0 ? 0
                        : row.qty().multiply(BigDecimal.valueOf(100)).divide(totalQty, 0, RoundingMode.HALF_UP).intValue();
                allocations.add(new AdminStagingPointDtos.StockAllocation(
                        row.campaignId(), row.campaignName(), row.qty(), percent
                ));
            }
            allocations.sort(Comparator.comparing(AdminStagingPointDtos.StockAllocation::campaignName));
            items.add(new AdminStagingPointDtos.StockItem(
                    first.itemId(), first.itemName(), first.unit(), totalQty, allocations
            ));
        }
        return items;
    }

    public UUID create(AdminStagingPointDtos.UpsertRequest request) {
        UUID id = UUID.randomUUID();
        jdbcTemplate.update("""
                insert into diem_tap_ket(id, chien_dich_id, name, address_text, lat, lng, contact_name, contact_phone, capacity_json)
                values (?, ?, ?, ?, ?, ?, ?, ?, cast(? as jsonb))
                """, id, request.campaignId(), request.name(), request.addressText(), request.lat(), request.lng(),
                request.contactName(), request.contactPhone(), toCapacityJsonb(request));
        return id;
    }

    public int update(UUID pointId, AdminStagingPointDtos.UpsertRequest request) {
        return jdbcTemplate.update("""
                update diem_tap_ket
                set chien_dich_id = ?, name = ?, address_text = ?, lat = ?, lng = ?, contact_name = ?, contact_phone = ?,
                    capacity_json = cast(? as jsonb)
                where id = ?
                """, request.campaignId(), request.name(), request.addressText(), request.lat(), request.lng(),
                request.contactName(), request.contactPhone(), toCapacityJsonb(request), pointId);
    }

    public int delete(UUID pointId) {
        return jdbcTemplate.update("delete from diem_tap_ket where id = ?", pointId);
    }
}
