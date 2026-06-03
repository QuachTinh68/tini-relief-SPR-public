package com.example.cuutro_backend.utils;

import java.math.BigDecimal;
import java.math.RoundingMode;

import com.example.cuutro_backend.repositories.projections.CampaignNeedProjection;

/**
 * Quy đổi nhu cầu chiến dịch sang VND để tổng hợp tiến độ (tiền + hiện vật).
 */
public final class CampaignNeedValuation {

    private CampaignNeedValuation() {
    }

    public static BigDecimal targetVnd(CampaignNeedProjection need) {
        if (need == null) {
            return BigDecimal.ZERO;
        }
        String kind = normalizeKind(need.getKind());
        BigDecimal requiredAmount = nz(need.getRequiredAmount());
        BigDecimal requiredQty = nz(need.getRequiredQty());
        BigDecimal unitValue = nz(need.getEstimatedUnitValue());

        if ("CASH".equals(kind)) {
            return requiredAmount;
        }
        if (requiredAmount.compareTo(BigDecimal.ZERO) > 0) {
            return requiredAmount;
        }
        if (requiredQty.compareTo(BigDecimal.ZERO) > 0 && unitValue.compareTo(BigDecimal.ZERO) > 0) {
            return requiredQty.multiply(unitValue);
        }
        return BigDecimal.ZERO;
    }

    public static BigDecimal receivedVnd(CampaignNeedProjection need) {
        if (need == null) {
            return BigDecimal.ZERO;
        }
        String kind = normalizeKind(need.getKind());
        if ("CASH".equals(kind)) {
            return nz(need.getReceivedAmount());
        }
        BigDecimal receivedQty = nz(need.getReceivedQty());
        BigDecimal unitValue = nz(need.getEstimatedUnitValue());
        if (receivedQty.compareTo(BigDecimal.ZERO) > 0 && unitValue.compareTo(BigDecimal.ZERO) > 0) {
            return receivedQty.multiply(unitValue);
        }
        return nz(need.getReceivedAmount());
    }

    public static BigDecimal sumTargetVnd(Iterable<CampaignNeedProjection> needs) {
        BigDecimal total = BigDecimal.ZERO;
        if (needs == null) {
            return total;
        }
        for (CampaignNeedProjection need : needs) {
            total = total.add(targetVnd(need));
        }
        return total;
    }

    public static BigDecimal sumReceivedVnd(Iterable<CampaignNeedProjection> needs) {
        BigDecimal total = BigDecimal.ZERO;
        if (needs == null) {
            return total;
        }
        for (CampaignNeedProjection need : needs) {
            total = total.add(receivedVnd(need));
        }
        return total;
    }

    /** Đơn giá quy đổi khi copy / backfill từ yêu cầu hoặc danh mục vật phẩm. */
    public static BigDecimal deriveUnitValue(String kind, BigDecimal qty, BigDecimal amount, BigDecimal catalogUnitValue) {
        if ("CASH".equals(normalizeKind(kind))) {
            return null;
        }
        if (qty != null && qty.compareTo(BigDecimal.ZERO) > 0 && amount != null && amount.compareTo(BigDecimal.ZERO) > 0) {
            return amount.divide(qty, 2, RoundingMode.HALF_UP);
        }
        if (catalogUnitValue != null && catalogUnitValue.compareTo(BigDecimal.ZERO) > 0) {
            return catalogUnitValue;
        }
        return null;
    }

    private static String normalizeKind(String kind) {
        return kind == null ? "" : kind.trim().toUpperCase();
    }

    private static BigDecimal nz(BigDecimal value) {
        return value == null ? BigDecimal.ZERO : value;
    }
}
