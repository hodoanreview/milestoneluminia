-- 1. Tiến độ từng bài học (hỗ trợ đa lộ trình)
create table public.lesson_progress (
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

-- 2. Code nháp / bài làm của người học theo từng bài
create table public.saved_code (
  user_id uuid references auth.users(id) on delete cascade not null,
  track_slug text not null,
  lesson_id text not null,
  code text not null default '',
  passed boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (user_id, track_slug, lesson_id)
);

-- 3. Lịch sử làm Quiz
create table public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  track_slug text not null,
  lesson_id text not null,
  score smallint not null check (score between 0 and 100),
  answers jsonb not null default '{}'::jsonb,
  completed_at timestamptz not null default now()
);

-- 4. Ghi chú cá nhân theo từng bài
create table public.lesson_notes (
  user_id uuid references auth.users(id) on delete cascade not null,
  track_slug text not null,
  lesson_id text not null,
  content text not null default '',
  updated_at timestamptz not null default now(),
  primary key (user_id, track_slug, lesson_id)
);

-- Index hỗ trợ truy vấn nhanh theo khóa học
create index idx_quiz_attempts_user_track on public.quiz_attempts (user_id, track_slug, lesson_id);

-- Bật Row Level Security (RLS) cho cả 4 bảng
alter table public.lesson_progress enable row level security;
alter table public.saved_code enable row level security;
alter table public.quiz_attempts enable row level security;
alter table public.lesson_notes enable row level security;

-- Policy: Chỉ chủ sở hữu dữ liệu mới được đọc/ghi dữ liệu của chính mình
create policy "Users manage own progress" on public.lesson_progress
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own saved_code" on public.saved_code
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own quiz_attempts" on public.quiz_attempts
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own lesson_notes" on public.lesson_notes
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 5. Nội dung Khóa học (Tracks) - đọc công khai
create table if not exists public.tracks (
  slug text primary key,
  title text not null,
  short_description text not null default '',
  default_practice_mode text not null default 'ts-sandbox'
    check (default_practice_mode in ('ts-sandbox', 'reading-quiz')),
  modules jsonb not null default '[]'::jsonb,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

-- 6. Nội dung Bài học (Lessons) - đọc công khai
create table if not exists public.lessons (
  track_slug text references public.tracks(slug) on delete cascade not null,
  id text not null,
  order_label text not null,
  title text not null,
  estimated_minutes int not null default 20,
  practice_mode text
    check (practice_mode in ('ts-sandbox', 'reading-quiz')),
  allow_quick_mark boolean not null default false,
  objectives jsonb not null default '[]'::jsonb,
  sections jsonb not null default '[]'::jsonb,
  exercise jsonb,
  quiz jsonb not null default '[]'::jsonb,
  summary jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  primary key (track_slug, id)
);

alter table public.tracks enable row level security;
alter table public.lessons enable row level security;

create policy "Anyone can read tracks" on public.tracks
  for select using (true);

create policy "Anyone can read lessons" on public.lessons
  for select using (true);

grant usage on schema public to anon, authenticated;
grant select on public.tracks to anon, authenticated;
grant select on public.lessons to anon, authenticated;

-- Cho phép user đã đăng nhập thêm/sửa/xóa khóa học & bài học qua trang /admin
create policy "Authenticated users manage tracks" on public.tracks
  for all to authenticated using (true) with check (true);

create policy "Authenticated users manage lessons" on public.lessons
  for all to authenticated using (true) with check (true);

grant all on public.tracks to authenticated;
grant all on public.lessons to authenticated;
