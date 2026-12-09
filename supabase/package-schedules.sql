create table if not exists public.tour_packages (
  id text primary key,
  position integer not null unique,
  title text not null,
  price_idr bigint,
  price_usd numeric(12, 2),
  days jsonb not null default '[]'::jsonb check (jsonb_typeof(days) = 'array'),
  includes jsonb not null default '[]'::jsonb check (jsonb_typeof(includes) = 'array'),
  updated_at timestamptz not null default now()
);

alter table public.tour_packages
  add column if not exists price_idr bigint,
  add column if not exists price_usd numeric(12, 2);

create table if not exists public.schedule_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.tour_packages enable row level security;
alter table public.schedule_admins enable row level security;

grant select on public.tour_packages to anon, authenticated;
grant insert, update, delete on public.tour_packages to authenticated;
grant select on public.schedule_admins to authenticated;

drop policy if exists "Public can read tour packages" on public.tour_packages;
create policy "Public can read tour packages"
  on public.tour_packages for select to anon, authenticated using (true);

drop policy if exists "Admins can insert tour packages" on public.tour_packages;
create policy "Admins can insert tour packages"
  on public.tour_packages for insert to authenticated
  with check (exists (select 1 from public.schedule_admins where user_id = (select auth.uid())));

drop policy if exists "Admins can update tour packages" on public.tour_packages;
create policy "Admins can update tour packages"
  on public.tour_packages for update to authenticated
  using (exists (select 1 from public.schedule_admins where user_id = (select auth.uid())))
  with check (exists (select 1 from public.schedule_admins where user_id = (select auth.uid())));

drop policy if exists "Admins can delete tour packages" on public.tour_packages;
create policy "Admins can delete tour packages"
  on public.tour_packages for delete to authenticated
  using (exists (select 1 from public.schedule_admins where user_id = (select auth.uid())));

drop policy if exists "Admins can read their own allow-list row" on public.schedule_admins;
create policy "Admins can read their own allow-list row"
  on public.schedule_admins for select to authenticated
  using (user_id = (select auth.uid()));

do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'tour_packages'
  ) then
    alter publication supabase_realtime add table public.tour_packages;
  end if;
end;
$$;

-- Seed data: run scripts/seed.mjs
