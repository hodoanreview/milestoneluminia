-- ============================================================================
-- PHẦN 1: DỮ LIỆU NGƯỜI HỌC (4 BẢNG)
-- ============================================================================

create table if not exists public.lesson_progress (
  user_id uuid references auth.users(id) on delete cascade not null,
  track_slug text not null,
  lesson_id text not null,
  status text not null default 'not_started'
    check (status in ('not_started', 'in_progress', 'needs_review', 'completed')),
  theory_completed boolean not null default false,
  exercise_passed boolean not null default false,
  best_quiz_score smallint,
  latest_quiz_score smallint,
  updated_at timestamptz not null default now(),
  primary key (user_id, track_slug, lesson_id)
);

create table if not exists public.saved_code (
  user_id uuid references auth.users(id) on delete cascade not null,
  track_slug text not null,
  lesson_id text not null,
  code text not null default '',
  passed boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (user_id, track_slug, lesson_id)
);

create table if not exists public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  track_slug text not null,
  lesson_id text not null,
  score smallint not null check (score between 0 and 100),
  answers jsonb not null default '{}'::jsonb,
  completed_at timestamptz not null default now()
);

create table if not exists public.lesson_notes (
  user_id uuid references auth.users(id) on delete cascade not null,
  track_slug text not null,
  lesson_id text not null,
  content text not null default '',
  updated_at timestamptz not null default now(),
  primary key (user_id, track_slug, lesson_id)
);

create index if not exists idx_quiz_attempts_user_track on public.quiz_attempts (user_id, track_slug, lesson_id);

alter table public.lesson_progress enable row level security;
alter table public.saved_code enable row level security;
alter table public.quiz_attempts enable row level security;
alter table public.lesson_notes enable row level security;

grant usage on schema public to anon, authenticated;
grant all on public.lesson_progress to authenticated;
grant all on public.saved_code to authenticated;
grant all on public.quiz_attempts to authenticated;
grant all on public.lesson_notes to authenticated;

-- ============================================================================
-- PHẦN 2: HỆ THỐNG QUẢN TRỊ NỘI DUNG ADMIN CMS (4 BẢNG)
-- ============================================================================

create table if not exists public.tracks (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  description text not null default '',
  default_practice_mode text not null default 'ts-sandbox'
    check (default_practice_mode in ('ts-sandbox', 'reading-quiz')),
  is_published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.modules (
  id uuid primary key default gen_random_uuid(),
  track_id uuid references public.tracks(id) on delete cascade not null,
  title text not null,
  goal text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.lessons (
  id uuid primary key default gen_random_uuid(),
  track_id uuid references public.tracks(id) on delete cascade not null,
  module_id uuid references public.modules(id) on delete cascade not null,
  slug text not null,
  order_label text not null default '01',
  title text not null,
  estimated_minutes smallint not null default 20,
  practice_mode text
    check (practice_mode in ('ts-sandbox', 'reading-quiz')),
  objectives jsonb not null default '[]'::jsonb,
  sections jsonb not null default '[]'::jsonb,
  exercise jsonb,
  summary jsonb not null default '[]'::jsonb,
  is_published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (track_id, slug)
);

create table if not exists public.quiz_questions (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid references public.lessons(id) on delete cascade not null,
  question text not null,
  options jsonb not null default '[]'::jsonb,
  correct_option_id text not null,
  explanation text not null default '',
  topic text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_modules_track_sort on public.modules (track_id, sort_order);
create index if not exists idx_lessons_track_module_sort on public.lessons (track_id, module_id, sort_order);
create index if not exists idx_quiz_lesson_sort on public.quiz_questions (lesson_id, sort_order);

alter table public.tracks enable row level security;
alter table public.modules enable row level security;
alter table public.lessons enable row level security;
alter table public.quiz_questions enable row level security;

-- Thay email admin thật của bạn vào đây khi chạy SQL
create or replace function public.is_admin()
returns boolean
language sql
stable
as $$
  select coalesce(auth.jwt() ->> 'email', '') = 'your-admin-email@gmail.com';
$$;

grant select on public.tracks, public.modules, public.lessons, public.quiz_questions to anon, authenticated;
grant all on public.tracks, public.modules, public.lessons, public.quiz_questions to authenticated;

-- ============================================================================
-- PHẦN 3: BẢO MẬT PHÂN QUYỀN ADMIN (user_roles + email_confirmed_at)
-- ============================================================================

create table if not exists public.user_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'student' check (role in ('admin', 'student')),
  created_at timestamptz not null default now()
);

alter table public.user_roles enable row level security;

create policy "Users can read own role" on public.user_roles
  for select using (auth.uid() = user_id);

-- Cập nhật is_admin(): kiểm tra bảng user_roles (gắn theo user_id)
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = auth.uid() and role = 'admin'
  );
$$;

-- Gắn quyền admin cho user của bạn (chạy 1 lần với user_id thật từ auth.users):
-- insert into public.user_roles (user_id, role) values ('<YOUR_USER_UUID>', 'admin')
-- on conflict (user_id) do update set role = 'admin';

-- ============================================================================
-- PHẦN 4: DUYỆT TÀI KHOẢN HỌC VIÊN (pending / approved / rejected)
-- ============================================================================

alter table public.user_roles
  add column if not exists email text not null default '',
  add column if not exists status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected'));

create policy "Admins manage all user_roles" on public.user_roles
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Tự động tạo dòng pending trong user_roles khi có người đăng ký mới
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
as $$
begin
  insert into public.user_roles (user_id, email, role, status)
  values (new.id, coalesce(new.email, ''), 'student', 'pending')
  on conflict (user_id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================================================
-- PHẦN 5: DANH MỤC, MEDIA ASSETS & AUDIT LOGS (CMS V2)
-- ============================================================================

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  description text not null default '',
  sort_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_email text not null,
  action text not null,
  entity text not null,
  details text not null default '',
  created_at timestamptz not null default now()
);

alter table public.categories enable row level security;
alter table public.audit_logs enable row level security;

create policy "Anyone can read published categories" on public.categories
  for select using (is_published = true or public.is_admin());

create policy "Admins manage categories" on public.categories
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "Admins read audit_logs" on public.audit_logs
  for select to authenticated using (public.is_admin());

create policy "Admins insert audit_logs" on public.audit_logs
  for insert to authenticated with check (public.is_admin());

grant select on public.categories to anon, authenticated;
grant all on public.categories, public.audit_logs to authenticated;

-- ============================================================================
-- PHẦN 6: DYNAMIC PAGE BUILDER (pages & page_blocks)
-- ============================================================================

create table if not exists public.page_blocks (
  id text primary key,
  page_slug text not null default 'home',
  label text not null,
  enabled boolean not null default true,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

alter table public.page_blocks enable row level security;

create policy "Anyone can read page_blocks" on public.page_blocks
  for select using (true);

create policy "Admins manage page_blocks" on public.page_blocks
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

grant select on public.page_blocks to anon, authenticated;
grant all on public.page_blocks to authenticated;

-- ============================================================================
-- PHẦN 7: ĐA NGÔN NGỮ (ui_translations)
-- ============================================================================

create table if not exists public.ui_translations (
  locale text not null,
  key text not null,
  value text not null default '',
  updated_at timestamptz not null default now(),
  primary key (locale, key)
);

alter table public.ui_translations enable row level security;

create policy "Anyone can read ui_translations" on public.ui_translations
  for select using (true);

create policy "Admins manage ui_translations" on public.ui_translations
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

grant select on public.ui_translations to anon, authenticated;
grant all on public.ui_translations to authenticated;

-- ============================================================================
-- PHẦN 8: LIÊN KẾT KHÓA HỌC VỚI DANH MỤC (categories <-> tracks)
-- ============================================================================

alter table public.tracks
  add column if not exists category_slug text references public.categories(slug) on delete set null,
  add column if not exists difficulty text not null default 'beginner',
  add column if not exists duration_label text not null default '30 ngày',
  add column if not exists cover_url text not null default '';
