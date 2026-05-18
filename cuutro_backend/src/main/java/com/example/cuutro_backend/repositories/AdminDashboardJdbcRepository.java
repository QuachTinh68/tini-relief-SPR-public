package com.example.cuutro_backend.repositories;

import java.math.BigDecimal;
import java.sql.Array;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import java.util.UUID;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import com.example.cuutro_backend.dtos.admin.dashboard.AdminDashboardOverviewResponse;
import com.example.cuutro_backend.dtos.admin.map.AdminMapItemResponse;

import lombok.RequiredArgsConstructor;

@Repository
@RequiredArgsConstructor
public class AdminDashboardJdbcRepository {
    private final JdbcTemplate jdbcTemplate;

    public AdminDashboardOverviewResponse findOverview(String granularity) {
        AdminDashboardOverviewResponse.KpiSummary kpi = queryKpiSummary();
        List<AdminDashboardOverviewResponse.TimelinePoint> timeline = queryTimeline(granularity);
        List<AdminDashboardOverviewResponse.CampaignStatusPoint> campaignStatus = queryCampaignStatus();
        List<AdminDashboardOverviewResponse.QuarterPoint> quarterPoints = queryQuarterCampaigns();
        List<AdminDashboardOverviewResponse.NeedGapPoint> topNeeds = queryTopNeeds();
        List<AdminDashboardOverviewResponse.ContributionPoint> contribution = queryContributionStructure();
        List<AdminDashboardOverviewResponse.InventoryPoint> inventories = queryInventories();
        List<AdminDashboardOverviewResponse.AssetReturnPoint> assetReturns = queryAssetReturn();
        List<AdminDashboardOverviewResponse.TaskPoint> tasks = queryTodayTasks(kpi);
        List<AdminDashboardOverviewResponse.ActivityPoint> activities = queryActivities();
        List<AdminDashboardOverviewResponse.TopDonorPoint> topDonors = queryTopDonors();

        List<String> warnings = new ArrayList<>();
        if (timeline.isEmpty()) warnings.add("Không đủ dữ liệu cho biểu đồ hỗ trợ theo thời gian.");
        if (topNeeds.isEmpty()) warnings.add("Không đủ dữ liệu nhu cầu để tính top nhu cầu còn thiếu.");
        if (inventories.isEmpty()) warnings.add("Không có giao dịch kho để hiển thị tồn kho.");
        if (activities.isEmpty()) warnings.add("Không có nhật ký hoạt động để hiển thị activity feed.");
        if (topDonors.isEmpty()) warnings.add("Không có dữ liệu đóng góp để xếp hạng người ủng hộ.");

        return new AdminDashboardOverviewResponse(
                kpi,
                timeline,
                campaignStatus,
                quarterPoints,
                topNeeds,
                contribution,
                inventories,
                assetReturns,
                tasks,
                activities,
                topDonors,
                warnings
        );
    }

    public List<AdminMapItemResponse> findMapItems(List<String> types, int limit) {
        List<String> safeTypes = sanitizeTypes(types);
        String inPlaceholders = String.join(",", Collections.nCopies(safeTypes.size(), "?"));
        String sql = """
                select *
                from (
                  select
                    v.item_id,
                    case when v.item_type = 'yeu_cau' then 'request' else 'campaign' end as item_type,
                    v.title,
                    v.workflow_status,
                    v.support_status,
                    v.severity,
                    v.address_text,
                    v.affected_people,
                    v.category_codes,
                    v.updated_at,
                    cast(ST_Y(v.geom::geometry) as double precision) as lat,
                    cast(ST_X(v.geom::geometry) as double precision) as lng
                  from v_map_items v
                  where v.geom is not null
                    and v.item_type in ('yeu_cau', 'chien_dich')

                  union all

                  select
                    dt.id as item_id,
                    'warehouse' as item_type,
                    dt.name as title,
                    null::text as workflow_status,
                    null::text as support_status,
                    null::text as severity,
                    dt.address_text,
                    null::integer as affected_people,
                    array['KHO']::text[] as category_codes,
                    c.updated_at,
                    cast(coalesce(ST_Y(dt.geom::geometry), dt.lat) as double precision) as lat,
                    cast(coalesce(ST_X(dt.geom::geometry), dt.lng) as double precision) as lng
                  from diem_tap_ket dt
                  join chien_dich c on c.id = dt.chien_dich_id
                  where dt.geom is not null or (dt.lat is not null and dt.lng is not null)

                  union all

                  select
                    br.id as item_id,
                    'volunteer' as item_type,
                    coalesce(h.title, 'Báo cáo hiện trường') as title,
                    null::text as workflow_status,
                    null::text as support_status,
                    null::text as severity,
                    null::text as address_text,
                    null::integer as affected_people,
                    array['TNV']::text[] as category_codes,
                    br.submitted_at as updated_at,
                    cast(br.lat as double precision) as lat,
                    cast(br.lng as double precision) as lng
                  from bao_cao_hien_truong br
                  left join hoat_dong h on h.id = br.hoat_dong_id
                  where br.lat is not null and br.lng is not null
                ) points
                where item_type in (%s)
                order by updated_at desc
                limit ?
                """.formatted(inPlaceholders);

        List<Object> params = new ArrayList<>(safeTypes);
        params.add(Math.max(1, Math.min(limit, 1000)));
        return jdbcTemplate.query(sql, (rs, rowNum) -> mapRow(rs), params.toArray());
    }

    private AdminDashboardOverviewResponse.KpiSummary queryKpiSummary() {
        long pendingRequests = queryLong("""
                select count(*)
                from yeu_cau
                where status not in ('CLOSED', 'REJECTED', 'CONVERTED_TO_CAMPAIGN')
                """);
        long activeCampaigns = queryLong("""
                select count(*)
                from chien_dich
                where status in ('FUNDRAISING_OPEN', 'OPERATING')
                """);
        long recordedCashDonations = queryLong("""
                select count(distinct dg.id)
                from dong_gop dg
                join dong_gop_item di on di.dong_gop_id = dg.id
                where di.kind = 'CASH'
                  and dg.status not in ('REJECTED', 'CANCELLED')
                """);
        long shippingLots = queryLong("""
                select count(*)
                from tiep_nhan_item tni
                join tiep_nhan tn on tn.id = tni.tiep_nhan_id
                where tni.kind <> 'CASH'
                  and tn.status in ('RECEIVED_PENDING_CONFIRM')
                """);
        long assetsNeedReturn = queryLong("""
                select count(*)
                from yeu_cau_hoan_tra
                where status in ('REQUESTED', 'APPROVED', 'SCHEDULED', 'RETURNED_PENDING_CONFIRM', 'ISSUE_OPEN')
                """);

        double totalSupportValue = queryDouble("""
                select coalesce(sum(
                  case
                    when di.kind = 'CASH' then coalesce(di.pledged_amount, 0)
                    else coalesce(di.pledged_amount, 0) + coalesce(di.pledged_qty, 0) * coalesce(n.estimated_unit_value, 0)
                  end
                ), 0)
                from dong_gop_item di
                join dong_gop dg on dg.id = di.dong_gop_id
                left join nhu_cau n on n.id = di.nhu_cau_id
                where dg.status not in ('REJECTED', 'CANCELLED')
                """);

        return new AdminDashboardOverviewResponse.KpiSummary(
                pendingRequests,
                activeCampaigns,
                totalSupportValue,
                recordedCashDonations,
                shippingLots,
                assetsNeedReturn
        );
    }

    private List<AdminDashboardOverviewResponse.TimelinePoint> queryTimeline(String granularity) {
        String normalized = granularity == null ? "month" : granularity.trim().toLowerCase();
        String truncUnit;
        String periodKeyFormat;
        String periodLabelFormat;
        String lookbackInterval;
        switch (normalized) {
            case "day" -> {
                truncUnit = "day";
                periodKeyFormat = "YYYY-MM-DD";
                periodLabelFormat = "DD/MM";
                lookbackInterval = "30 days";
            }
            case "year" -> {
                truncUnit = "year";
                periodKeyFormat = "YYYY";
                periodLabelFormat = "YYYY";
                lookbackInterval = "5 years";
            }
            default -> {
                truncUnit = "month";
                periodKeyFormat = "YYYY-MM";
                periodLabelFormat = "MM/YYYY";
                lookbackInterval = "12 months";
            }
        }

        String sql = """
                with donation_totals as (
                  select
                    dg.id as donation_id,
                    date_trunc('%s', dg.created_at) as period_at,
                    dg.is_anonymous as is_anonymous,
                    coalesce(sum(
                      case
                        when di.kind = 'CASH' then coalesce(di.pledged_amount, 0)
                        else coalesce(di.pledged_amount, 0) + coalesce(di.pledged_qty, 0) * coalesce(n.estimated_unit_value, 0)
                      end
                    ), 0) as donation_value
                  from dong_gop dg
                  left join dong_gop_item di on di.dong_gop_id = dg.id
                  left join nhu_cau n on n.id = di.nhu_cau_id
                  where dg.created_at >= now() - interval '%s'
                    and dg.status not in ('REJECTED', 'CANCELLED')
                  group by dg.id, period_at, dg.is_anonymous
                )
                select
                  to_char(period_at, '%s') as period_key,
                  to_char(period_at, '%s') as period_label,
                  count(*) as donation_count,
                  sum(case when is_anonymous then 1 else 0 end) as anonymous_count,
                  sum(case when is_anonymous then 0 else 1 end) as public_count,
                  coalesce(sum(donation_value), 0) as donation_value
                from donation_totals
                group by period_at
                order by period_at
                """.formatted(truncUnit, lookbackInterval, periodKeyFormat, periodLabelFormat);

        return jdbcTemplate.query(sql, (rs, rowNum) -> new AdminDashboardOverviewResponse.TimelinePoint(
                rs.getString("period_key"),
                rs.getString("period_label"),
                rs.getLong("donation_count"),
                rs.getLong("anonymous_count"),
                rs.getLong("public_count"),
                rs.getBigDecimal("donation_value") == null ? 0d : rs.getBigDecimal("donation_value").doubleValue()
        ));
    }

    private List<AdminDashboardOverviewResponse.CampaignStatusPoint> queryCampaignStatus() {
        long ready = queryLong("select count(*) from chien_dich where status = 'READY'");
        long open = queryLong("select count(*) from chien_dich where status = 'FUNDRAISING_OPEN'");
        long closedFunding = queryLong("select count(*) from chien_dich where status = 'FUNDRAISING_CLOSED'");
        long ended = queryLong("select count(*) from chien_dich where status in ('CLOSED', 'ARCHIVED')");
        return List.of(
                new AdminDashboardOverviewResponse.CampaignStatusPoint("ready", "Chờ mở", ready),
                new AdminDashboardOverviewResponse.CampaignStatusPoint("open", "Đang mở", open),
                new AdminDashboardOverviewResponse.CampaignStatusPoint("closed_funding", "Đóng gây quỹ", closedFunding),
                new AdminDashboardOverviewResponse.CampaignStatusPoint("ended", "Đã kết thúc", ended)
        );
    }

    private List<AdminDashboardOverviewResponse.QuarterPoint> queryQuarterCampaigns() {
        return jdbcTemplate.query("""
                select
                  'Q' || extract(quarter from created_at)::text as quarter,
                  count(*) as value
                from chien_dich
                where extract(year from created_at) = extract(year from now())
                group by extract(quarter from created_at)
                order by extract(quarter from created_at)
                """, (rs, rowNum) -> new AdminDashboardOverviewResponse.QuarterPoint(
                rs.getString("quarter"),
                rs.getLong("value")
        ));
    }

    private List<AdminDashboardOverviewResponse.NeedGapPoint> queryTopNeeds() {
        return jdbcTemplate.query("""
                with supported as (
                  select
                    di.nhu_cau_id,
                    sum(coalesce(di.pledged_qty, 0)) as supported_qty
                  from dong_gop_item di
                  join dong_gop dg on dg.id = di.dong_gop_id
                  where di.nhu_cau_id is not null
                    and dg.status not in ('REJECTED', 'CANCELLED')
                  group by di.nhu_cau_id
                )
                select
                  coalesce(vp.name, n.ten_tu_do, 'Nhu cầu') as label,
                  coalesce(n.required_qty, 0) as required_qty,
                  coalesce(s.supported_qty, 0) as supported_qty,
                  greatest(coalesce(n.required_qty, 0) - coalesce(s.supported_qty, 0), 0) as missing_qty
                from nhu_cau n
                left join vat_pham vp on vp.id = n.vat_pham_id
                left join supported s on s.nhu_cau_id = n.id
                where n.kind <> 'CASH'
                  and n.required_qty is not null
                order by missing_qty desc
                limit 5
                """, (rs, rowNum) -> new AdminDashboardOverviewResponse.NeedGapPoint(
                rs.getString("label"),
                getDouble(rs, "required_qty"),
                getDouble(rs, "supported_qty"),
                getDouble(rs, "missing_qty")
        ));
    }

    private List<AdminDashboardOverviewResponse.ContributionPoint> queryContributionStructure() {
        return jdbcTemplate.query("""
                select
                  cast(di.kind as text) as kind,
                  coalesce(sum(
                    case
                      when di.kind = 'CASH' then coalesce(di.pledged_amount, 0)
                      else coalesce(di.pledged_amount, 0) + coalesce(di.pledged_qty, 0) * coalesce(n.estimated_unit_value, 0)
                    end
                  ), 0) as value
                from dong_gop_item di
                join dong_gop dg on dg.id = di.dong_gop_id
                left join nhu_cau n on n.id = di.nhu_cau_id
                where dg.status not in ('REJECTED', 'CANCELLED')
                group by di.kind
                order by value desc
                """, (rs, rowNum) -> {
            String kind = rs.getString("kind");
            return new AdminDashboardOverviewResponse.ContributionPoint(
                    kind.toLowerCase(),
                    labelByNeedKind(kind),
                    getDouble(rs, "value")
            );
        });
    }

    private List<AdminDashboardOverviewResponse.InventoryPoint> queryInventories() {
        return jdbcTemplate.query("""
                with tx as (
                  select
                    kg.kho_id,
                    sum(case when kg.tx_type in ('IN', 'TRANSFER_IN', 'RETURN') then coalesce(kg.qty, 0) else 0 end) as total_in,
                    sum(case when kg.tx_type in ('OUT', 'TRANSFER_OUT', 'DISTRIBUTE') then coalesce(kg.qty, 0) else 0 end) as total_out
                  from kho_giao_dich kg
                  group by kg.kho_id
                ),
                stock as (
                  select kho_id, sum(coalesce(qty, 0)) as stock
                  from ton_kho
                  group by kho_id
                )
                select
                  k.id,
                  coalesce(dt.name, dc.name, 'Kho') as name,
                  coalesce(tx.total_in, 0) as total_in,
                  coalesce(tx.total_out, 0) as total_out,
                  coalesce(stock.stock, 0) as stock
                from kho k
                left join diem_tap_ket dt on dt.id = k.diem_tap_ket_id
                left join diem_cuu_tro dc on dc.id = k.diem_cuu_tro_id
                left join tx on tx.kho_id = k.id
                left join stock on stock.kho_id = k.id
                order by name
                """, (rs, rowNum) -> new AdminDashboardOverviewResponse.InventoryPoint(
                rs.getString("name"),
                getDouble(rs, "total_in"),
                getDouble(rs, "total_out"),
                getDouble(rs, "stock")
        ));
    }

    private List<AdminDashboardOverviewResponse.AssetReturnPoint> queryAssetReturn() {
        return jdbcTemplate.query("""
                select cast(status as text) as status, count(*) as total
                from tai_san
                group by status
                """, (rs, rowNum) -> new AdminDashboardOverviewResponse.AssetReturnPoint(
                rs.getString("status").toLowerCase(),
                labelByAssetStatus(rs.getString("status")),
                rs.getLong("total")
        ));
    }

    private List<AdminDashboardOverviewResponse.TaskPoint> queryTodayTasks(AdminDashboardOverviewResponse.KpiSummary kpi) {
        return List.of(
                new AdminDashboardOverviewResponse.TaskPoint(kpi.pendingRequests() + " yêu cầu chưa duyệt", "Ưu tiên cao"),
                new AdminDashboardOverviewResponse.TaskPoint(kpi.recordedCashDonations() + " khoản tiền đã ghi nhận", "Chuyển khoản thành công"),
                new AdminDashboardOverviewResponse.TaskPoint(kpi.shippingLots() + " lô hàng đang vận chuyển", "Cần theo dõi tiếp nhận"),
                new AdminDashboardOverviewResponse.TaskPoint(kpi.assetsNeedReturn() + " tài sản cần hoàn trả", "Sắp quá hạn")
        );
    }

    private List<AdminDashboardOverviewResponse.ActivityPoint> queryActivities() {
        return jdbcTemplate.query("""
                select *
                from (
                  select
                    to_char(coalesce(gdt.verified_at, gdt.paid_at), 'HH24:MI') as at_time,
                    'Ghi nhận chuyển khoản ' || coalesce(gdt.bank_ref, gdt.id::text) as content,
                    'Tài chính' as grp,
                    coalesce(gdt.verified_at, gdt.paid_at, now()) as at_ts
                  from giao_dich_tien gdt
                  where gdt.status = 'VERIFIED'

                  union all

                  select
                    to_char(tn.received_at, 'HH24:MI') as at_time,
                    'Tiếp nhận vật phẩm tại điểm tập kết' as content,
                    'Kho' as grp,
                    tn.received_at as at_ts
                  from tiep_nhan tn

                  union all

                  select
                    to_char(dpnk.created_at, 'HH24:MI') as at_time,
                    'Cập nhật điều phối ' || dpnk.entity_type as content,
                    'Điều phối' as grp,
                    dpnk.created_at as at_ts
                  from dieu_phoi_nhat_ky dpnk
                ) t
                order by at_ts desc
                limit 12
                """, (rs, rowNum) -> new AdminDashboardOverviewResponse.ActivityPoint(
                rs.getString("at_time"),
                rs.getString("content"),
                rs.getString("grp")
        ));
    }

    private List<AdminDashboardOverviewResponse.TopDonorPoint> queryTopDonors() {
        return jdbcTemplate.query("""
                with donation_value as (
                  select
                    dg.id as donation_id,
                    coalesce(sum(
                      case
                        when di.kind = 'CASH' then coalesce(di.pledged_amount, 0)
                        else coalesce(di.pledged_amount, 0) + coalesce(di.pledged_qty, 0) * coalesce(n.estimated_unit_value, 0)
                      end
                    ), 0) as total_value
                  from dong_gop dg
                  left join dong_gop_item di on di.dong_gop_id = dg.id
                  left join nhu_cau n on n.id = di.nhu_cau_id
                  where dg.status not in ('REJECTED', 'CANCELLED')
                  group by dg.id
                )
                select
                  row_number() over(order by sum(dv.total_value) desc) as rank_no,
                  coalesce(u.full_name, dg.donor_display_name, 'Người ủng hộ') as donor_name,
                  count(distinct dg.id) as turns,
                  sum(dv.total_value) as total_value,
                  to_char(max(dg.created_at), 'DD/MM/YYYY HH24:MI') as latest_at
                from dong_gop dg
                left join users u on u.id = dg.user_id
                join donation_value dv on dv.donation_id = dg.id
                group by coalesce(u.full_name, dg.donor_display_name, 'Người ủng hộ')
                order by total_value desc
                limit 8
                """, (rs, rowNum) -> new AdminDashboardOverviewResponse.TopDonorPoint(
                rs.getLong("rank_no"),
                rs.getString("donor_name"),
                "Tổng hợp",
                rs.getLong("turns"),
                getDouble(rs, "total_value"),
                rs.getString("latest_at")
        ));
    }

    private long queryLong(String sql) {
        Long value = jdbcTemplate.queryForObject(sql, Long.class);
        return value == null ? 0L : value;
    }

    private double queryDouble(String sql) {
        BigDecimal value = jdbcTemplate.queryForObject(sql, BigDecimal.class);
        return value == null ? 0d : value.doubleValue();
    }

    private double getDouble(ResultSet rs, String column) throws SQLException {
        BigDecimal value = rs.getBigDecimal(column);
        return value == null ? 0d : value.doubleValue();
    }

    private String labelByNeedKind(String kind) {
        return switch (String.valueOf(kind)) {
            case "CASH" -> "Tiền";
            case "ITEM" -> "Hiện vật";
            case "ASSET" -> "Tài sản";
            case "SERVICE" -> "Dịch vụ";
            case "HUMAN" -> "Nhân lực";
            default -> "Khác";
        };
    }

    private String labelByAssetStatus(String status) {
        return switch (String.valueOf(status)) {
            case "ACTIVE_LOAN" -> "Đang dùng";
            case "RETURN_PENDING" -> "Sắp trả";
            case "RETURNED" -> "Đã trả";
            case "DAMAGED" -> "Hỏng";
            case "LOST" -> "Thất lạc";
            default -> status;
        };
    }

    private List<String> sanitizeTypes(List<String> types) {
        List<String> normalized = (types == null || types.isEmpty())
                ? List.of("request", "campaign", "warehouse", "volunteer")
                : types.stream()
                    .map(t -> t == null ? "" : t.trim().toLowerCase())
                    .filter(t -> t.equals("request") || t.equals("campaign") || t.equals("warehouse") || t.equals("volunteer"))
                    .toList();
        return normalized.isEmpty() ? List.of("request", "campaign", "warehouse", "volunteer") : normalized;
    }

    private AdminMapItemResponse mapRow(ResultSet rs) throws SQLException {
        UUID id = rs.getObject("item_id", UUID.class);
        String type = rs.getString("item_type");
        String title = rs.getString("title");
        String workflowStatus = rs.getString("workflow_status");
        String supportStatus = rs.getString("support_status");
        String severity = rs.getString("severity");
        String addressText = rs.getString("address_text");
        Integer affectedPeople = rs.getObject("affected_people") == null ? null : rs.getInt("affected_people");
        OffsetDateTime updatedAt = rs.getObject("updated_at", OffsetDateTime.class);
        Double lat = rs.getObject("lat") == null ? null : rs.getDouble("lat");
        Double lng = rs.getObject("lng") == null ? null : rs.getDouble("lng");

        Array categoryArray = rs.getArray("category_codes");
        List<String> categoryCodes = List.of();
        if (categoryArray != null) {
            Object raw = categoryArray.getArray();
            if (raw instanceof String[] arr) {
                categoryCodes = Arrays.stream(arr).filter(v -> v != null && !v.isBlank()).toList();
            }
        }

        return new AdminMapItemResponse(
                id,
                type,
                title,
                workflowStatus,
                supportStatus,
                severity,
                addressText,
                lat,
                lng,
                affectedPeople,
                categoryCodes,
                updatedAt
        );
    }
}

