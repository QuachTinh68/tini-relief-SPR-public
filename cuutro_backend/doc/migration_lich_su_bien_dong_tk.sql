-- Lịch sử biến động số dư / từng dòng sao kê ngân hàng (đồng bộ từ Google Apps Script hoặc nguồn khác).
-- Khác với giao_dich_tien: bảng kia gắn bắt buộc với dong_gop; bảng này lưu mọi giao dịch vào TK nhận tiền.

create table if not exists lich_su_bien_dong_tk (
  id              uuid primary key default gen_random_uuid(),
  ma_gd_ngoai     text not null,
  so_tai_khoan    text not null,
  mo_ta           text,
  so_tien         numeric(18, 2) not null,
  thoi_diem       timestamptz not null,
  nguon_sync      text not null default 'GOOGLE_APPS_SCRIPT',
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  constraint uq_lich_su_ma_stk unique (ma_gd_ngoai, so_tai_khoan)
);

create index if not exists idx_lich_su_stk_time on lich_su_bien_dong_tk (so_tai_khoan, thoi_diem desc);

-- (Tuỳ chọn) Liên kết sau khi đối soát tay / tự động với khoản ủng hộ đã xác nhận
-- alter table lich_su_bien_dong_tk
--   add column if not exists giao_dich_tien_id uuid references giao_dich_tien(id) on delete set null;
