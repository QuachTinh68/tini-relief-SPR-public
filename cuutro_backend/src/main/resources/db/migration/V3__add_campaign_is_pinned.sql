-- Schema gốc (doc/v20.sql) thường thuộc postgres; Flyway chạy bằng cuutro_user.
-- Nếu không đủ quyền, chạy thêm: doc/migrations/V3_add_campaign_is_pinned_manual.sql (đăng nhập postgres).

do $$ begin
  alter table chien_dich add column if not exists is_pinned boolean not null default false;
exception when insufficient_privilege then null; end $$;

do $$ begin
  alter table chien_dich add column if not exists pinned_at timestamptz;
exception when insufficient_privilege then null; end $$;

do $$ begin
  create index if not exists idx_chien_dich_pinned_public
    on chien_dich (is_pinned, pinned_at desc nulls last)
    where is_pinned = true;
exception when insufficient_privilege then null; end $$;
