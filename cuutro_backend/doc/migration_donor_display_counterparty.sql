-- Tên hiển thị khi khách không đăng nhập & không ẩn danh; tên người chuyển sau khi đối soát sao kê

alter table dong_gop add column if not exists donor_display_name text;

alter table giao_dich_tien add column if not exists counterparty_name text;

comment on column dong_gop.donor_display_name is 'Họ tên do người ủng hộ nhập (khách), khi không ẩn danh';
comment on column giao_dich_tien.counterparty_name is 'Tên người chuyển trích từ mô tả sao kê ngân hàng sau khi khớp';
