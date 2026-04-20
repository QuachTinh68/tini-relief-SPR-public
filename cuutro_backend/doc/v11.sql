-- v11 - campaign <-> staging point many-to-many

create table if not exists public.chien_dich_diem_tap_ket (
  chien_dich_id uuid not null references public.chien_dich(id) on delete cascade,
  diem_tap_ket_id uuid not null references public.diem_tap_ket(id) on delete cascade,
  created_at timestamptz not null default now(),
  created_by_admin uuid,
  primary key (chien_dich_id, diem_tap_ket_id)
);

-- Backfill from legacy single FK column if present
insert into public.chien_dich_diem_tap_ket (chien_dich_id, diem_tap_ket_id)
select dt.chien_dich_id, dt.id
from public.diem_tap_ket dt
where dt.chien_dich_id is not null
on conflict do nothing;

