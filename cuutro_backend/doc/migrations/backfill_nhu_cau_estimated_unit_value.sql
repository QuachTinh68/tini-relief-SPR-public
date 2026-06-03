-- Backfill đơn giá quy đổi cho hiện vật (chạy một lần trên DB hiện có).
-- Sau khi chạy: Mục tiêu tổng = tiền mặt + (số lượng × đơn giá) hoặc tổng tiền hạng mục.

-- 1) Từ tổng tiền / số lượng trên chính nhu_cau
UPDATE nhu_cau n
SET estimated_unit_value = round(n.required_amount / nullif(n.required_qty, 0), 2)
WHERE n.kind <> 'CASH'
  AND coalesce(n.estimated_unit_value, 0) = 0
  AND n.required_qty IS NOT NULL
  AND n.required_qty > 0
  AND n.required_amount IS NOT NULL
  AND n.required_amount > 0;

-- 2) Từ danh mục vật phẩm (default_estimated_value)
UPDATE nhu_cau n
SET estimated_unit_value = vp.default_estimated_value
FROM vat_pham vp
WHERE n.vat_pham_id = vp.id
  AND n.kind <> 'CASH'
  AND coalesce(n.estimated_unit_value, 0) = 0
  AND vp.default_estimated_value IS NOT NULL
  AND vp.default_estimated_value > 0;
