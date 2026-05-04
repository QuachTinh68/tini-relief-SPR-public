-- Donor marks shipment sent — tracked per dong_gop_item so multi-item donations update independently.

ALTER TABLE dong_gop_item
  ADD COLUMN IF NOT EXISTS donor_ship_confirmed_at timestamptz;

COMMENT ON COLUMN dong_gop_item.donor_ship_confirmed_at IS
  'When donor tapped «Xác nhận gửi» for this line only (independent of other lines on same dong_gop).';
