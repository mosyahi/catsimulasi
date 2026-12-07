-- ============================================================================
-- CATSimulasi — Hardening RLS, Function Privileges & Missing Index
-- ============================================================================

-- 1. Revoke public/anon execute on SECURITY DEFINER functions
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.is_admin() from public, anon;
revoke execute on function public.get_package_leaderboard(text, integer) from public, anon, authenticated;
grant execute on function public.get_package_leaderboard(text, integer) to service_role;

-- 2. Add missing FK index on question_reports(user_id)
create index if not exists idx_question_reports_user_id
  on public.question_reports (user_id);

-- 3. Remove overlapping FOR ALL admin policies (avoid multiple permissive SELECT/INSERT)
drop policy if exists "Admins can manage exam packages" on public.exam_packages;
create policy "Admins can insert exam packages"
  on public.exam_packages for insert to authenticated
  with check (public.is_admin());
create policy "Admins can update exam packages"
  on public.exam_packages for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy "Admins can delete exam packages"
  on public.exam_packages for delete to authenticated
  using (public.is_admin());

drop policy if exists "Admins can manage questions" on public.questions;
create policy "Admins can insert questions"
  on public.questions for insert to authenticated
  with check (public.is_admin());
create policy "Admins can update questions"
  on public.questions for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy "Admins can delete questions"
  on public.questions for delete to authenticated
  using (public.is_admin());

drop policy if exists "Admins can manage question reports" on public.question_reports;
create policy "Admins can view question reports"
  on public.question_reports for select to authenticated
  using (public.is_admin());
create policy "Admins can update question reports"
  on public.question_reports for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy "Admins can delete question reports"
  on public.question_reports for delete to authenticated
  using (public.is_admin());
