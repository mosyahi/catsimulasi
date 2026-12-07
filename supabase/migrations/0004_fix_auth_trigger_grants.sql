-- 0004_fix_auth_trigger_grants.sql
-- Pastikan role internal Supabase Auth (supabase_auth_admin) dapat mengeksekusi trigger handle_new_user()
-- saat user baru mendaftar, tanpa membuka akses ke role publik (anon/authenticated).

grant execute on function public.handle_new_user() to supabase_auth_admin, postgres, service_role;
