create table if not exists public.local_partners (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in ('dining', 'stay')),
  name text not null,
  description text not null default '',
  location text not null default '',
  image_url text,
  website_url text,
  is_active boolean not null default true,
  position integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.local_partners enable row level security;
grant select on public.local_partners to anon, authenticated;
grant insert, update, delete on public.local_partners to authenticated;

drop policy if exists "Public can read active local partners" on public.local_partners;
create policy "Public can read active local partners"
  on public.local_partners for select to anon, authenticated
  using (is_active or exists (
    select 1 from public.schedule_admins where user_id = (select auth.uid())
  ));

drop policy if exists "Admins can insert local partners" on public.local_partners;
create policy "Admins can insert local partners"
  on public.local_partners for insert to authenticated
  with check (exists (select 1 from public.schedule_admins where user_id = (select auth.uid())));

drop policy if exists "Admins can update local partners" on public.local_partners;
create policy "Admins can update local partners"
  on public.local_partners for update to authenticated
  using (exists (select 1 from public.schedule_admins where user_id = (select auth.uid())))
  with check (exists (select 1 from public.schedule_admins where user_id = (select auth.uid())));

drop policy if exists "Admins can delete local partners" on public.local_partners;
create policy "Admins can delete local partners"
  on public.local_partners for delete to authenticated
  using (exists (select 1 from public.schedule_admins where user_id = (select auth.uid())));
