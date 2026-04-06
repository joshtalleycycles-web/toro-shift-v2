-- Run this in your Supabase project's SQL Editor (supabase.com → your project → SQL Editor)

-- 1. Create the shifts table
create table public.shifts (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  shift_date date not null,
  shift_type text not null default 'Dinner',
  pay_period date not null,
  data jsonb not null default '{}',
  notes text,
  photo_url text,
  created_at timestamptz default now()
);

-- 2. Enable Row Level Security (users can only see their own shifts)
alter table public.shifts enable row level security;

create policy "Users can manage their own shifts"
  on public.shifts
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 3. Create storage bucket for photos
-- Go to Storage in your Supabase dashboard and create a bucket called: shift-photos
-- Set it to Public so photo URLs work in the app
