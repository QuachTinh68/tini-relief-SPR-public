-- Per-item admin workflow on donation lines (independent approve / confirm).
-- Run once against your PostgreSQL database before deploying backend changes.

ALTER TABLE dong_gop_item
  ADD COLUMN IF NOT EXISTS admin_line_status text;

ALTER TABLE dong_gop_item DROP CONSTRAINT IF EXISTS dong_gop_item_admin_line_status_check;

ALTER TABLE dong_gop_item ADD CONSTRAINT dong_gop_item_admin_line_status_check
  CHECK (
    admin_line_status IS NULL
    OR admin_line_status IN ('PENDING', 'APPROVED', 'CONFIRMED', 'REJECTED')
  );

-- Lines with no pledged quantity are rejected.
UPDATE dong_gop_item
SET admin_line_status = 'REJECTED'
WHERE coalesce(pledged_qty, 0) <= 0;

-- Donation fully confirmed → every active line confirmed.
UPDATE dong_gop_item di
SET admin_line_status = 'CONFIRMED'
FROM dong_gop d
WHERE d.id = di.dong_gop_id
  AND cast(d.status as text) = 'CONFIRMED'
  AND coalesce(di.pledged_qty, 0) > 0;

-- Donation cancelled / rejected.
UPDATE dong_gop_item di
SET admin_line_status = 'REJECTED'
FROM dong_gop d
WHERE d.id = di.dong_gop_id
  AND cast(d.status as text) IN ('REJECTED', 'CANCELLED');

-- Single active line + donation already in transit: treat line as admin-approved (legacy).
UPDATE dong_gop_item di
SET admin_line_status = 'APPROVED'
FROM dong_gop d
WHERE d.id = di.dong_gop_id
  AND cast(d.status as text) IN ('SCHEDULED', 'RECEIVED_PENDING_CONFIRM')
  AND coalesce(di.pledged_qty, 0) > 0
  AND di.admin_line_status IS NULL
  AND (
    SELECT count(*) FROM dong_gop_item x
    WHERE x.dong_gop_id = d.id AND coalesce(x.pledged_qty, 0) > 0
  ) = 1;

-- Default remaining unknown rows to pending (multi-item donations keep independent approval).
UPDATE dong_gop_item
SET admin_line_status = 'PENDING'
WHERE admin_line_status IS NULL;

ALTER TABLE dong_gop_item ALTER COLUMN admin_line_status SET DEFAULT 'PENDING';

ALTER TABLE dong_gop_item ALTER COLUMN admin_line_status SET NOT NULL;
