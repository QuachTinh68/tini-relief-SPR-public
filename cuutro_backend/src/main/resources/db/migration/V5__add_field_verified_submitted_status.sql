-- Thêm giá trị 'FIELD_VERIFIED_SUBMITTED' vào enum yeu_cau_status.
-- Trạng thái dùng khi volunteer đã gửi báo cáo xác minh và đang chờ admin duyệt kết luận.
--
-- Lưu ý quyền: enum public.yeu_cau_status thuộc owner 'postgres', còn Flyway chạy bằng
-- 'cuutro_user'. Trong PostgreSQL, chỉ owner của TYPE mới được ALTER TYPE ... ADD VALUE
-- (GRANT USAGE không đủ). Vì vậy:
--   - Khi Flyway chạy bằng user thường, khối DO sẽ bắt insufficient_privilege và bỏ qua.
--   - Cần chạy thủ công file doc/migrations/V5_add_field_verified_submitted_status_manual.sql
--     bằng tài khoản postgres để thực sự thêm giá trị enum.
do $$
begin
  if not exists (
    select 1
    from pg_type t
    join pg_enum e on e.enumtypid = t.oid
    where t.typname = 'yeu_cau_status'
      and e.enumlabel = 'FIELD_VERIFIED_SUBMITTED'
  ) then
    execute 'alter type public.yeu_cau_status add value ''FIELD_VERIFIED_SUBMITTED'' after ''FIELD_VERIFYING''';
  end if;
exception when insufficient_privilege then null;
end $$;
