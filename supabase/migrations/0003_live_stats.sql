-- 0003_live_stats.sql
-- Tabel & RPC ringan untuk statistik live (pengguna online, total pengunjung, total simulasi selesai).

create table if not exists public.site_presence (
  session_id text primary key check (char_length(session_id) between 8 and 80),
  last_seen timestamptz not null default now(),
  page_path text not null default '/'
);

create index if not exists idx_site_presence_last_seen
  on public.site_presence (last_seen desc);

alter table public.site_presence enable row level security;

create table if not exists public.site_counters (
  id text primary key,
  total_visitors bigint not null default 0,
  total_submissions bigint not null default 0,
  updated_at timestamptz not null default now()
);

alter table public.site_counters enable row level security;

insert into public.site_counters (id, total_visitors, total_submissions)
values ('global', 0, 0)
on conflict (id) do nothing;

-- Ambil ringkasan statistik live (aggregate-only, tanpa PII)
create or replace function public.get_live_site_stats()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_online integer;
  v_visitors bigint;
  v_submissions bigint;
  v_attempts bigint;
  v_questions bigint;
  v_packages bigint;
begin
  select count(*)::integer
    into v_online
  from public.site_presence
  where last_seen >= now() - interval '5 minutes';

  select coalesce(total_visitors, 0), coalesce(total_submissions, 0)
    into v_visitors, v_submissions
  from public.site_counters
  where id = 'global';

  select count(*)::bigint
    into v_attempts
  from public.exam_attempts;

  select count(*)::bigint
    into v_questions
  from public.questions q
  join public.exam_packages p on p.id = q.package_id
  where p.is_published = true;

  select count(*)::bigint
    into v_packages
  from public.exam_packages
  where is_published = true;

  return jsonb_build_object(
    'online_now', greatest(coalesce(v_online, 0), 0),
    'total_visitors', coalesce(v_visitors, 0),
    'total_submissions', greatest(coalesce(v_submissions, 0), coalesce(v_attempts, 0)),
    'total_questions', coalesce(v_questions, 0),
    'total_packages', coalesce(v_packages, 0)
  );
end;
$$;

-- Catat heartbeat pengguna aktif & tambah total pengunjung jika pengunjung baru
create or replace function public.record_site_heartbeat(
  p_session_id text,
  p_is_new_visitor boolean default false,
  p_page_path text default '/'
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_clean_id text;
  v_clean_path text;
  v_existed boolean;
begin
  v_clean_id := trim(coalesce(p_session_id, ''));
  if char_length(v_clean_id) < 8 or char_length(v_clean_id) > 80 then
    return public.get_live_site_stats();
  end if;

  v_clean_path := left(coalesce(nullif(trim(p_page_path), ''), '/'), 120);

  select exists(
    select 1 from public.site_presence where session_id = v_clean_id
  ) into v_existed;

  insert into public.site_presence (session_id, last_seen, page_path)
  values (v_clean_id, now(), v_clean_path)
  on conflict (session_id) do update
    set last_seen = now(),
        page_path = excluded.page_path;

  -- Bersihkan sesi kedaluwarsa > 15 menit agar tabel tetap super ringan
  delete from public.site_presence
  where last_seen < now() - interval '15 minutes';

  if p_is_new_visitor and not v_existed then
    insert into public.site_counters (id, total_visitors, total_submissions, updated_at)
    values ('global', 1, 0, now())
    on conflict (id) do update
      set total_visitors = public.site_counters.total_visitors + 1,
          updated_at = now();
  end if;

  return public.get_live_site_stats();
end;
$$;

-- Tambah counter simulasi selesai (termasuk Guest Mode)
create or replace function public.increment_exam_submission()
returns bigint
language plpgsql
security definer
set search_path = public
as $$
declare
  v_total bigint;
begin
  insert into public.site_counters (id, total_visitors, total_submissions, updated_at)
  values ('global', 0, 1, now())
  on conflict (id) do update
    set total_submissions = public.site_counters.total_submissions + 1,
        updated_at = now()
  returning total_submissions into v_total;

  return v_total;
end;
$$;

revoke all on function public.get_live_site_stats() from public;
revoke all on function public.record_site_heartbeat(text, boolean, text) from public;
revoke all on function public.increment_exam_submission() from public;

grant execute on function public.get_live_site_stats() to anon, authenticated, service_role;
grant execute on function public.record_site_heartbeat(text, boolean, text) to anon, authenticated, service_role;
grant execute on function public.increment_exam_submission() to anon, authenticated, service_role;
