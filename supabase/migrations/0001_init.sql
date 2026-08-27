-- Optional schema if you later connect a Supabase project.
-- The app currently runs in guest mode with localStorage.

create table if not exists public.profiles (
  id uuid primary key,
  email text not null,
  full_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.interview_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  role text not null,
  level text not null,
  technology text not null,
  status text not null default 'in_progress',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.interview_questions (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.interview_sessions(id) on delete cascade,
  question_text text not null,
  order_in_session integer not null default 1,
  created_at timestamptz not null default now()
);

create table if not exists public.user_answers (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.interview_questions(id) on delete cascade,
  session_id uuid not null references public.interview_sessions(id) on delete cascade,
  answer_text text not null,
  score integer,
  feedback text,
  created_at timestamptz not null default now()
);

alter table public.interview_sessions enable row level security;
alter table public.interview_questions enable row level security;
alter table public.user_answers enable row level security;
alter table public.profiles enable row level security;
