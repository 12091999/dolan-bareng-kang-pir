-- Run after tour-bookings.sql. New requests hold inventory while pending,
-- but public booking notices and confirmed trip closures use approved rows only.
alter table public.tour_reservations
  add column if not exists trip_days integer not null default 1,
  add column if not exists reserved_tours text[] not null default '{}';

alter table public.tour_reservations alter column status set default 'pending';
alter table public.tour_reservations drop constraint if exists tour_reservations_status_check;
-- Existing auto-confirmed rows were never reviewed by an admin, so queue them
-- for review instead of publishing them as approved notices during migration.
update public.tour_reservations set status = 'pending' where status = 'confirmed';
update public.tour_reservations set status = 'rejected' where status = 'cancelled';
alter table public.tour_reservations add constraint tour_reservations_status_check
  check (status in ('pending', 'approved', 'rejected', 'completed'));
drop index if exists public.tour_reservations_inventory_idx;
create index tour_reservations_inventory_idx
  on public.tour_reservations (travel_date, time_slot)
  where status in ('pending', 'approved');

drop policy if exists "Admins can read tour reservations" on public.tour_reservations;
create policy "Admins can read tour reservations"
  on public.tour_reservations for select to authenticated
  using (exists (select 1 from public.schedule_admins where user_id = (select auth.uid())));
drop policy if exists "Admins can update tour reservation status" on public.tour_reservations;
create policy "Admins can update tour reservation status"
  on public.tour_reservations for update to authenticated
  using (status in ('pending','approved') and exists (select 1 from public.schedule_admins where user_id = (select auth.uid())))
  with check (status in ('approved','rejected','completed') and exists (select 1 from public.schedule_admins where user_id = (select auth.uid())));
drop policy if exists "Admins can delete tour reservations" on public.tour_reservations;
create policy "Admins can delete tour reservations"
  on public.tour_reservations for delete to authenticated
  using (exists (select 1 from public.schedule_admins where user_id = (select auth.uid())));
grant select on public.tour_reservations to authenticated;
grant update (status), delete on public.tour_reservations to authenticated;

create or replace function public.get_tour_slots(p_tour_id text, p_booking_type text, p_date date)
returns table (slot_label text, slots_remaining integer)
language plpgsql security definer set search_path = '' as $$
declare allowed_slots text[];
begin
  if p_booking_type not in ('individual', 'package') then raise exception 'INVALID_BOOKING_TYPE'; end if;
  if p_date < (now() at time zone 'Asia/Jakarta')::date then raise exception 'DATE_IN_PAST'; end if;
  if p_tour_id not in ('ijen','djawatan','bangsring','tabuhan','pulau-merah','baluran','alas-purwo','jagir','teluk-hijau','route-south','route-west','route-north') then raise exception 'INVALID_TOUR'; end if;
  allowed_slots := case when p_tour_id in ('ijen','route-west') then array['23:30']::text[]
    when p_tour_id in ('tabuhan','bangsring','route-north') then array['07:30','09:00']::text[]
    when p_tour_id in ('pulau-merah','route-south') then array['06:30','13:00']::text[]
    else array['08:00','10:00','13:00']::text[] end;
  return query
  select requested.slot_label,
    case when exists (select 1 from public.tour_reservations r where r.booking_type='package'
      and r.status in ('pending','approved') and p_date between r.travel_date and (r.travel_date + r.trip_days - 1)) then 0
    when p_booking_type='package' and exists (select 1 from public.tour_reservations r where r.booking_type='individual'
      and r.status in ('pending','approved') and r.travel_date=p_date) then 0
    when exists (select 1 from public.tour_reservations r where r.booking_type='individual'
      and r.status='approved' and p_date between r.travel_date and (r.travel_date + 1)) then 0
    else case when count(r.id)>0 then 0 else 4 end end
  from unnest(allowed_slots) requested(slot_label)
  left join public.tour_reservations r on r.travel_date=p_date
    and r.tour_id=p_tour_id and r.booking_type='individual' and r.status in ('pending','approved')
  where p_date > (now() at time zone 'Asia/Jakarta')::date or requested.slot_label::time > (now() at time zone 'Asia/Jakarta')::time
  group by requested.slot_label order by requested.slot_label;
end $$;

create or replace function public.get_tour_available_dates(p_tour_id text, p_booking_type text, p_start_date date, p_days integer default 30)
returns table (travel_date date, available_slots integer)
language plpgsql security definer set search_path = '' as $$
declare allowed_slots text[]; minimum_party_size integer;
begin
  if p_booking_type not in ('individual','package') then raise exception 'INVALID_BOOKING_TYPE'; end if;
  if p_days is null or p_days < 1 or p_days > 90 then raise exception 'INVALID_DATE_RANGE'; end if;
  if p_start_date < (now() at time zone 'Asia/Jakarta')::date then raise exception 'DATE_IN_PAST'; end if;
  if p_tour_id not in ('ijen','djawatan','bangsring','tabuhan','pulau-merah','baluran','alas-purwo','jagir','teluk-hijau','route-south','route-west','route-north') then raise exception 'INVALID_TOUR'; end if;
  allowed_slots := case when p_tour_id in ('ijen','route-west') then array['23:30']::text[]
    when p_tour_id in ('tabuhan','bangsring','route-north') then array['07:30','09:00']::text[]
    when p_tour_id in ('pulau-merah','route-south') then array['06:30','13:00']::text[]
    else array['08:00','10:00','13:00']::text[] end;
  minimum_party_size := case when p_booking_type='package' then 4 else 1 end;
  return query
  select d.travel_date, count(*)::integer
  from (
    select (p_start_date+g.offset_days)::date travel_date, s.slot_label,
      case when exists (select 1 from public.tour_reservations r where r.booking_type='package' and r.status in ('pending','approved')
        and (p_start_date+g.offset_days)::date between r.travel_date and (r.travel_date+r.trip_days-1)) then 0
      when p_booking_type='package' and exists (select 1 from public.tour_reservations r where r.booking_type='individual'
        and r.status in ('pending','approved') and r.travel_date=(p_start_date+g.offset_days)::date) then 0
      when exists (select 1 from public.tour_reservations r where r.booking_type='individual' and r.status='approved'
        and (p_start_date+g.offset_days)::date between r.travel_date and (r.travel_date+1)) then 0
      else case when count(r.id)>0 then 0 else 4 end end remaining
    from generate_series(0,p_days-1) g(offset_days) cross join unnest(allowed_slots) s(slot_label)
    left join public.tour_reservations r on r.travel_date=(p_start_date+g.offset_days)::date
      and r.tour_id=p_tour_id and r.booking_type='individual' and r.status in ('pending','approved')
    where (p_start_date+g.offset_days)::date > (now() at time zone 'Asia/Jakarta')::date
      or s.slot_label::time > (now() at time zone 'Asia/Jakarta')::time
    group by g.offset_days,s.slot_label
  ) d where d.remaining >= minimum_party_size group by d.travel_date order by d.travel_date;
end $$;

drop function if exists public.create_tour_reservation(text,text,text,date,text,integer,text,text,text);
create or replace function public.create_tour_reservation(
  p_tour_id text, p_tour_name text, p_booking_type text, p_date date, p_time_slot text,
  p_party_size integer, p_customer_name text, p_phone text, p_email text default null,
  p_trip_days integer default 1, p_reserved_tours text[] default '{}'
) returns table (reservation_code text, slots_remaining integer)
language plpgsql security definer set search_path = '' as $$
declare allowed_slots text[]; unit_price integer; reserved_code text; total_reserved integer; end_date date; lock_day integer;
begin
  if p_booking_type not in ('individual','package') then raise exception 'INVALID_BOOKING_TYPE'; end if;
  if p_tour_id not in ('ijen','djawatan','bangsring','tabuhan','pulau-merah','baluran','alas-purwo','jagir','teluk-hijau','route-south','route-west','route-north') then raise exception 'INVALID_TOUR'; end if;
  if p_date < (now() at time zone 'Asia/Jakarta')::date then raise exception 'DATE_IN_PAST'; end if;
  if p_trip_days is null or p_trip_days < 1 or p_trip_days > 14 or (p_booking_type='individual' and p_trip_days<>1) then raise exception 'INVALID_TRIP_LENGTH'; end if;
  if p_party_size is null or p_party_size < (case when p_booking_type='package' then 4 else 1 end) or p_party_size>4 then raise exception 'INVALID_PARTY_SIZE'; end if;
  if length(trim(coalesce(p_customer_name,'')))<2 or length(trim(coalesce(p_phone,'')))<6 or length(p_customer_name)>100 or length(p_phone)>30 or length(coalesce(p_email,''))>254 then raise exception 'INVALID_CONTACT'; end if;
  if p_tour_name is null or length(trim(p_tour_name))<2 or length(p_tour_name)>120 then raise exception 'INVALID_TOUR_NAME'; end if;
  allowed_slots := case when p_tour_id in ('ijen','route-west') then array['23:30']::text[]
    when p_tour_id in ('tabuhan','bangsring','route-north') then array['07:30','09:00']::text[]
    when p_tour_id in ('pulau-merah','route-south') then array['06:30','13:00']::text[]
    else array['08:00','10:00','13:00']::text[] end;
  if not (p_time_slot=any(allowed_slots)) then raise exception 'INVALID_TIME_SLOT'; end if;
  if p_date=(now() at time zone 'Asia/Jakarta')::date and p_time_slot::time <= (now() at time zone 'Asia/Jakarta')::time then raise exception 'TIME_IN_PAST'; end if;
  end_date := p_date+p_trip_days-1;
  for lock_day in 0..p_trip_days-1 loop
    perform pg_advisory_xact_lock(hashtextextended((p_date+lock_day)::text,0));
  end loop;
  if exists (select 1 from public.tour_reservations r where r.status in ('pending','approved')
    and (r.booking_type='package' or p_booking_type='package')
    and daterange(r.travel_date,r.travel_date+r.trip_days,'[)') && daterange(p_date,end_date+1,'[)')) then raise exception 'DATE_BLOCKED'; end if;
  if p_booking_type='individual' then
    if exists (select 1 from public.tour_reservations r where r.status='approved' and r.booking_type='individual'
      and p_date between r.travel_date and (r.travel_date+1)) then raise exception 'DATE_BLOCKED'; end if;
    select count(*)::integer into total_reserved from public.tour_reservations r
    where r.status in ('pending','approved') and r.booking_type='individual' and r.tour_id=p_tour_id and r.travel_date=p_date;
    if total_reserved>0 then raise exception 'SLOT_FULL'; end if;
    select count(*)::integer into total_reserved from public.tour_reservations r
    where r.status in ('pending','approved') and r.booking_type='individual' and r.travel_date=p_date;
    if total_reserved>=2 then raise exception 'DATE_BLOCKED'; end if;
  elsif exists (select 1 from public.tour_reservations r where r.status in ('pending','approved')
    and r.booking_type='individual'
    and ((r.travel_date between p_date and end_date)
      or (r.status='approved' and daterange(r.travel_date,r.travel_date+2,'[)') && daterange(p_date,end_date+1,'[)')))) then raise exception 'DATE_BLOCKED';
  end if;
  unit_price := case when p_booking_type='package' then 550000 else 300000 end;
  reserved_code := upper(substr(replace(gen_random_uuid()::text,'-',''),1,10));
  insert into public.tour_reservations(reservation_code,tour_id,tour_name,booking_type,travel_date,time_slot,party_size,unit_price_idr,customer_name,phone,email,status,trip_days,reserved_tours)
  values(reserved_code,p_tour_id,trim(p_tour_name),p_booking_type,p_date,p_time_slot,p_party_size,unit_price,trim(p_customer_name),trim(p_phone),nullif(trim(p_email),''),'pending',p_trip_days,coalesce(p_reserved_tours,'{}'));
  return query select reserved_code,0;
end $$;

create or replace function public.get_tour_booking_notices(p_start_date date, p_days integer default 30)
returns table (reservation_code text, tour_id text, tour_name text, booking_type text, travel_date date, end_date date)
language sql stable security definer set search_path = '' as $$
  select r.reservation_code,r.tour_id,r.tour_name,r.booking_type,r.travel_date,(r.travel_date+r.trip_days-1)::date
  from public.tour_reservations r
  where r.status='approved' and r.travel_date < p_start_date+p_days and r.travel_date+r.trip_days > p_start_date
  order by r.travel_date
$$;

revoke all on function public.get_tour_booking_notices(date,integer) from public;
grant execute on function public.get_tour_booking_notices(date,integer) to anon,authenticated;
revoke all on function public.create_tour_reservation(text,text,text,date,text,integer,text,text,text,integer,text[]) from public;
grant execute on function public.create_tour_reservation(text,text,text,date,text,integer,text,text,text,integer,text[]) to anon,authenticated;
