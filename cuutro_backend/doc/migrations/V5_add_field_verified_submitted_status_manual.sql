-- File thủ công cho V5: thêm giá trị 'FIELD_VERIFIED_SUBMITTED' vào enum public.yeu_cau_status.
-- Chạy bằng tài khoản 'postgres' (owner của type) trên DB 'cuutro' khi Flyway (chạy bằng
-- 'cuutro_user') không đủ quyền ALTER TYPE.
--
-- Ví dụ chạy qua psql:
--   psql -h localhost -U postgres -d cuutro -f doc/migrations/V5_add_field_verified_submitted_status_manual.sql
--
-- Lưu ý: ALTER TYPE ... ADD VALUE không thể bọc trong transaction cùng câu lệnh khác,
-- nên file này để câu lệnh đứng riêng.
alter type public.yeu_cau_status add value if not exists 'FIELD_VERIFIED_SUBMITTED' after 'FIELD_VERIFYING';
