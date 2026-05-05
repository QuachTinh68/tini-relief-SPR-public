-- Campaign report lifecycle for post-campaign transparency.
-- Baseline-on-migrate is enabled in application-local.yaml.

do $$ begin
  create type campaign_report_status as enum (
    'DRAFT',
    'SUBMITTED',
    'NEED_MORE_INFO',
    'APPROVED',
    'PUBLISHED',
    'UNPUBLISHED',
    'REJECTED',
    'ARCHIVED'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type campaign_report_visibility as enum ('INTERNAL','PUBLIC');
exception when duplicate_object then null; end $$;

do $$ begin
  create type campaign_report_source_role as enum ('ADMIN','VOLUNTEER');
exception when duplicate_object then null; end $$;

do $$ begin
  create type campaign_report_type as enum (
    'FINAL_REPORT',
    'VOLUNTEER_REPORT',
    'FINANCIAL_REPORT',
    'DISTRIBUTION_REPORT'
  );
exception when duplicate_object then null; end $$;

create table if not exists campaign_report (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references chien_dich(id) on delete cascade,
  title text not null,
  summary text,
  public_title text,
  public_summary text,
  report_type campaign_report_type not null default 'FINAL_REPORT',
  source_role campaign_report_source_role not null,
  created_by uuid references users(id) on delete set null,
  pdf_attachment_id uuid references attachment(id) on delete restrict,
  status campaign_report_status not null default 'DRAFT',
  visibility campaign_report_visibility not null default 'INTERNAL',
  version_no integer not null default 1,
  is_featured boolean not null default false,
  is_public_safe boolean not null default false,
  closeout_snapshot_json jsonb,
  reviewed_by uuid references users(id) on delete set null,
  reviewed_at timestamptz,
  review_note text,
  published_by uuid references users(id) on delete set null,
  published_at timestamptz,
  unpublished_by uuid references users(id) on delete set null,
  unpublished_at timestamptz,
  unpublished_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

do $$ begin
  create index if not exists idx_campaign_report_campaign on campaign_report(campaign_id, created_at desc);
exception when insufficient_privilege then null; end $$;

do $$ begin
  create index if not exists idx_campaign_report_status on campaign_report(status, visibility, created_at desc);
exception when insufficient_privilege then null; end $$;

do $$ begin
  create index if not exists idx_campaign_report_pdf_attachment on campaign_report(pdf_attachment_id);
exception when insufficient_privilege then null; end $$;

do $$ begin
  create index if not exists idx_campaign_report_public on campaign_report(campaign_id, published_at desc)
  where status = 'PUBLISHED' and visibility = 'PUBLIC';
exception when insufficient_privilege then null; end $$;

