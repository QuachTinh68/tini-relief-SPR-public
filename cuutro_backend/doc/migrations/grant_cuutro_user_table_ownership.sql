-- Tùy chọn (một lần): chuyển owner toàn bộ bảng public sang cuutro_user
-- để Flyway migration sau này không bị "must be owner of table ...".
-- Chạy bằng postgres trong database cuutro.

DO $$
DECLARE
  r RECORD;
BEGIN
  FOR r IN
    SELECT tablename
    FROM pg_tables
    WHERE schemaname = 'public'
  LOOP
    EXECUTE format('ALTER TABLE public.%I OWNER TO cuutro_user', r.tablename);
  END LOOP;
END $$;
