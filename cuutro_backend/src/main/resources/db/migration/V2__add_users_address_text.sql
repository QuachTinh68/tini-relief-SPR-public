do $$ begin
  alter table users add column if not exists address_text text;
exception when insufficient_privilege then null; end $$;

