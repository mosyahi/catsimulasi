-- ============================================================================
-- CATSimulasi — Initial Schema Migration (Supabase / PostgreSQL)
-- Mengikuti Supabase Postgres Best Practices:
-- 1. UUID PKs, timestamptz, text, smallint, jsonb
-- 2. Explicit indexes untuk semua foreign key, filter, dan leaderboard
-- 3. Row-Level Security (RLS) aktif di seluruh tabel publik
-- 4. Pemisahan tabel question_solutions (kunci & pembahasan) agar tidak bisa
--    diintip lewat anon/authenticated key saat ujian berlangsung
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. PROFILES (sinkron dengan auth.users)
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default 'Pejuang ASN',
  target_formation text,
  role text not null default 'user' check (role in ('user', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users can view their own profile"
  on public.profiles
  for select
  to authenticated
  using ((select auth.uid()) = id);

create policy "Users can update their own profile"
  on public.profiles
  for update
  to authenticated
  using ((select auth.uid()) = id)
  with check (
    (select auth.uid()) = id
    and role = (select p.role from public.profiles p where p.id = (select auth.uid()))
  );

-- Auto-create profile saat user baru mendaftar via Supabase Auth
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(
      nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
      nullif(trim(new.raw_user_meta_data ->> 'name'), ''),
      'Pejuang ASN'
    )
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Helper role check untuk policy admin
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid())
      and role = 'admin'
  );
$$;

-- ----------------------------------------------------------------------------
-- 2. EXAM PACKAGES (Daftar Paket Tryout SKD)
-- ----------------------------------------------------------------------------
create table if not exists public.exam_packages (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text not null default '',
  exam_type text not null default 'SKD' check (exam_type in ('SKD', 'TWK_DRILL', 'TIU_DRILL', 'TKP_DRILL')),
  year_standard smallint not null default 2026,
  duration_minutes smallint not null default 100 check (duration_minutes > 0),
  passing_grades jsonb not null default '{"umum":{"twk":65,"tiu":80,"tkp":166}}'::jsonb,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_exam_packages_published
  on public.exam_packages (is_published, created_at desc);

alter table public.exam_packages enable row level security;

create policy "Anyone can read published exam packages"
  on public.exam_packages
  for select
  to anon, authenticated
  using (is_published = true or public.is_admin());

create policy "Admins can manage exam packages"
  on public.exam_packages
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- 3. QUESTIONS (Konten Soal Publik — Tanpa Kunci & Tanpa Pembahasan)
-- ----------------------------------------------------------------------------
create table if not exists public.questions (
  id uuid primary key default gen_random_uuid(),
  package_id uuid not null references public.exam_packages (id) on delete cascade,
  subtest text not null check (subtest in ('TWK', 'TIU', 'TKP')),
  topic text not null,
  order_index smallint not null check (order_index > 0),
  stem text not null,
  image_url text,
  options jsonb not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists idx_questions_package_subtest_order
  on public.questions (package_id, subtest, order_index);

alter table public.questions enable row level security;

create policy "Anyone can read active questions of published packages"
  on public.questions
  for select
  to anon, authenticated
  using (
    (
      is_active = true
      and exists (
        select 1
        from public.exam_packages ep
        where ep.id = questions.package_id
          and ep.is_published = true
      )
    )
    or public.is_admin()
  );

create policy "Admins can manage questions"
  on public.questions
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- 4. QUESTION SOLUTIONS (Kunci Jawaban, Bobot TKP & Pembahasan — STRICT RLS!)
-- Hanya boleh diakses dari Next.js Server (service_role) atau role admin.
-- ----------------------------------------------------------------------------
create table if not exists public.question_solutions (
  question_id uuid primary key references public.questions (id) on delete cascade,
  correct_option text check (correct_option in ('A', 'B', 'C', 'D', 'E')),
  option_scores jsonb not null,
  explanation text not null,
  reference_source text,
  updated_at timestamptz not null default now()
);

alter table public.question_solutions enable row level security;

create policy "Only admins can read or manage question solutions via client"
  on public.question_solutions
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- 5. EXAM ATTEMPTS (Riwayat Skor, Breakdown Topik & Soal Salah untuk Remedial)
-- Penulisan dilakukan lewat Server API setelah grading terverifikasi.
-- ----------------------------------------------------------------------------
create table if not exists public.exam_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  package_id uuid not null references public.exam_packages (id) on delete cascade,
  track text not null default 'umum' check (track in ('umum', 'cumlaude', 'disabilitas', 'papua', 'diaspora', 'kalimantan')),
  score_twk smallint not null check (score_twk >= 0),
  score_tiu smallint not null check (score_tiu >= 0),
  score_tkp smallint not null check (score_tkp >= 0),
  total_score smallint not null check (total_score >= 0),
  is_passed boolean not null default false,
  duration_seconds integer not null check (duration_seconds >= 0),
  topic_breakdown jsonb not null default '[]'::jsonb,
  wrong_question_ids uuid[] not null default '{}'::uuid[],
  created_at timestamptz not null default now()
);

create index if not exists idx_exam_attempts_user_recent
  on public.exam_attempts (user_id, created_at desc);

create index if not exists idx_exam_attempts_leaderboard
  on public.exam_attempts (package_id, is_passed desc, total_score desc, duration_seconds asc);

alter table public.exam_attempts enable row level security;

create policy "Users can read their own exam attempts"
  on public.exam_attempts
  for select
  to authenticated
  using ((select auth.uid()) = user_id or public.is_admin());

-- ----------------------------------------------------------------------------
-- 6. QUESTION REPORTS (Laporan Typo / Regulasi Berubah dari Peserta)
-- ----------------------------------------------------------------------------
create table if not exists public.question_reports (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.questions (id) on delete cascade,
  user_id uuid references public.profiles (id) on delete set null,
  reason text not null,
  detail text not null default '',
  status text not null default 'open' check (status in ('open', 'reviewed', 'resolved', 'dismissed')),
  created_at timestamptz not null default now()
);

create index if not exists idx_question_reports_status_recent
  on public.question_reports (status, created_at desc);

create index if not exists idx_question_reports_question_id
  on public.question_reports (question_id);

alter table public.question_reports enable row level security;

create policy "Authenticated users can create question reports"
  on public.question_reports
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Admins can manage question reports"
  on public.question_reports
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- 7. LEADERBOARD RPC (Publik & Aman — Hanya Skor Terbaik per User per Paket)
-- ----------------------------------------------------------------------------
create or replace function public.get_package_leaderboard(
  target_package_slug text,
  max_rows integer default 50
)
returns table (
  rank bigint,
  display_name text,
  track text,
  score_twk smallint,
  score_tiu smallint,
  score_tkp smallint,
  total_score smallint,
  is_passed boolean,
  duration_seconds integer,
  created_at timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
  with best_per_user as (
    select distinct on (ea.user_id)
      ea.user_id,
      p.display_name,
      ea.track,
      ea.score_twk,
      ea.score_tiu,
      ea.score_tkp,
      ea.total_score,
      ea.is_passed,
      ea.duration_seconds,
      ea.created_at
    from public.exam_attempts ea
    join public.exam_packages ep on ep.id = ea.package_id
    join public.profiles p on p.id = ea.user_id
    where ep.slug = target_package_slug
      and ep.is_published = true
    order by
      ea.user_id,
      ea.is_passed desc,
      ea.total_score desc,
      ea.duration_seconds asc,
      ea.created_at asc
  )
  select
    row_number() over (
      order by b.is_passed desc, b.total_score desc, b.duration_seconds asc, b.created_at asc
    ) as rank,
    b.display_name,
    b.track,
    b.score_twk,
    b.score_tiu,
    b.score_tkp,
    b.total_score,
    b.is_passed,
    b.duration_seconds,
    b.created_at
  from best_per_user b
  limit least(greatest(max_rows, 1), 100);
$$;

grant execute on function public.get_package_leaderboard(text, integer) to anon, authenticated;
