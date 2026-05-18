-- Chạy file này bằng user postgres (hoặc owner của bảng chien_dich) trong database cuutro.
-- pgAdmin: Query Tool → dán script → Execute.
-- psql:  psql -U postgres -d cuutro -f doc/migrations/V3_add_campaign_is_pinned_manual.sql

ALTER TABLE chien_dich
    ADD COLUMN IF NOT EXISTS is_pinned boolean NOT NULL DEFAULT false;

ALTER TABLE chien_dich
    ADD COLUMN IF NOT EXISTS pinned_at timestamptz;

CREATE INDEX IF NOT EXISTS idx_chien_dich_pinned_public
    ON chien_dich (is_pinned, pinned_at DESC NULLS LAST)
    WHERE is_pinned = true;
