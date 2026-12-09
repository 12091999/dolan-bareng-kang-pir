-- =============================================================
-- schema.sql — run once on a fresh Supabase project
-- Seed data: node scripts/seed.mjs
-- =============================================================

-- ===================== TOURS =====================

CREATE TABLE IF NOT EXISTS tours (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug           TEXT UNIQUE NOT NULL,
  duration_hours INTEGER NOT NULL,
  difficulty     TEXT NOT NULL CHECK (difficulty IN ('Easy', 'Moderate', 'Challenging')),
  price_idr      INTEGER NOT NULL,
  max_people     INTEGER NOT NULL DEFAULT 5,
  rating         NUMERIC(2,1) NOT NULL,
  image_url      TEXT,
  position       INTEGER NOT NULL DEFAULT 0,
  created_at     TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS tour_translations (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tour_id     UUID NOT NULL REFERENCES tours(id) ON DELETE CASCADE,
  language    TEXT NOT NULL CHECK (language IN ('en', 'id')),
  title       TEXT NOT NULL,
  description TEXT NOT NULL,
  UNIQUE(tour_id, language)
);

CREATE TABLE IF NOT EXISTS tour_itinerary_items (
  id       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tour_id  UUID NOT NULL REFERENCES tours(id) ON DELETE CASCADE,
  language TEXT NOT NULL CHECK (language IN ('en', 'id')),
  position INTEGER NOT NULL,
  item     TEXT NOT NULL,
  UNIQUE (tour_id, language, position)
);

CREATE TABLE IF NOT EXISTS tour_included_items (
  id       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tour_id  UUID NOT NULL REFERENCES tours(id) ON DELETE CASCADE,
  language TEXT NOT NULL CHECK (language IN ('en', 'id')),
  position INTEGER NOT NULL,
  item     TEXT NOT NULL,
  UNIQUE (tour_id, language, position)
);

ALTER TABLE tours ENABLE ROW LEVEL SECURITY;
ALTER TABLE tour_translations ENABLE ROW LEVEL SECURITY;
ALTER TABLE tour_itinerary_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE tour_included_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "tours_public_read"
  ON tours FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "tour_translations_public_read"
  ON tour_translations FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "tour_itinerary_items_public_read"
  ON tour_itinerary_items FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "tour_included_items_public_read"
  ON tour_included_items FOR SELECT TO anon, authenticated USING (true);

GRANT INSERT, UPDATE, DELETE ON tours TO authenticated;
GRANT INSERT, UPDATE, DELETE ON tour_translations TO authenticated;
GRANT INSERT, UPDATE, DELETE ON tour_itinerary_items TO authenticated;
GRANT INSERT, UPDATE, DELETE ON tour_included_items TO authenticated;

DROP POLICY IF EXISTS "tours_admin_write" ON tours;
CREATE POLICY "tours_admin_write"
  ON tours FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.schedule_admins WHERE user_id = (SELECT auth.uid())))
  WITH CHECK (EXISTS (SELECT 1 FROM public.schedule_admins WHERE user_id = (SELECT auth.uid())));

DROP POLICY IF EXISTS "tour_translations_admin_write" ON tour_translations;
CREATE POLICY "tour_translations_admin_write"
  ON tour_translations FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.schedule_admins WHERE user_id = (SELECT auth.uid())))
  WITH CHECK (EXISTS (SELECT 1 FROM public.schedule_admins WHERE user_id = (SELECT auth.uid())));

DROP POLICY IF EXISTS "tour_itinerary_items_admin_write" ON tour_itinerary_items;
CREATE POLICY "tour_itinerary_items_admin_write"
  ON tour_itinerary_items FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.schedule_admins WHERE user_id = (SELECT auth.uid())))
  WITH CHECK (EXISTS (SELECT 1 FROM public.schedule_admins WHERE user_id = (SELECT auth.uid())));

DROP POLICY IF EXISTS "tour_included_items_admin_write" ON tour_included_items;
CREATE POLICY "tour_included_items_admin_write"
  ON tour_included_items FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.schedule_admins WHERE user_id = (SELECT auth.uid())))
  WITH CHECK (EXISTS (SELECT 1 FROM public.schedule_admins WHERE user_id = (SELECT auth.uid())));

-- ===================== TOUR PACKAGES & SCHEDULE ADMINS =====================

CREATE TABLE IF NOT EXISTS public.tour_packages (
  id         TEXT PRIMARY KEY,
  position   INTEGER NOT NULL UNIQUE,
  title      TEXT NOT NULL,
  price_idr  BIGINT,
  price_usd  NUMERIC(12, 2),
  days       JSONB NOT NULL DEFAULT '[]'::JSONB CHECK (jsonb_typeof(days) = 'array'),
  includes   JSONB NOT NULL DEFAULT '[]'::JSONB CHECK (jsonb_typeof(includes) = 'array'),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.tour_packages
  ADD COLUMN IF NOT EXISTS price_idr BIGINT,
  ADD COLUMN IF NOT EXISTS price_usd NUMERIC(12, 2);

CREATE TABLE IF NOT EXISTS public.schedule_admins (
  user_id    UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.tour_packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.schedule_admins ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON public.tour_packages TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.tour_packages TO authenticated;
GRANT SELECT ON public.schedule_admins TO authenticated;

DROP POLICY IF EXISTS "Public can read tour packages" ON public.tour_packages;
CREATE POLICY "Public can read tour packages"
  ON public.tour_packages FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Admins can insert tour packages" ON public.tour_packages;
CREATE POLICY "Admins can insert tour packages"
  ON public.tour_packages FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.schedule_admins WHERE user_id = (SELECT auth.uid())));

DROP POLICY IF EXISTS "Admins can update tour packages" ON public.tour_packages;
CREATE POLICY "Admins can update tour packages"
  ON public.tour_packages FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.schedule_admins WHERE user_id = (SELECT auth.uid())))
  WITH CHECK (EXISTS (SELECT 1 FROM public.schedule_admins WHERE user_id = (SELECT auth.uid())));

DROP POLICY IF EXISTS "Admins can delete tour packages" ON public.tour_packages;
CREATE POLICY "Admins can delete tour packages"
  ON public.tour_packages FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.schedule_admins WHERE user_id = (SELECT auth.uid())));

DROP POLICY IF EXISTS "Admins can read their own allow-list row" ON public.schedule_admins;
CREATE POLICY "Admins can read their own allow-list row"
  ON public.schedule_admins FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()));

-- To register an admin, run in SQL Editor:
--   INSERT INTO schedule_admins (user_id)
--   SELECT id FROM auth.users WHERE email = 'admin@example.com';
--
-- Or if you already know the UUID:
--   INSERT INTO schedule_admins (user_id) VALUES ('<uuid>');
--
-- Optional: call from the app with a secret instead of using SQL Editor:
--   ALTER DATABASE postgres SET app.admin_secret = 'your-secret-here';
CREATE OR REPLACE FUNCTION public.claim_admin_access(p_secret text)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF p_secret IS DISTINCT FROM current_setting('app.admin_secret', true) THEN
    RAISE EXCEPTION 'INVALID_SECRET';
  END IF;
  IF (SELECT auth.uid()) IS NULL THEN
    RAISE EXCEPTION 'NOT_AUTHENTICATED';
  END IF;
  INSERT INTO public.schedule_admins (user_id)
  VALUES ((SELECT auth.uid()))
  ON CONFLICT DO NOTHING;
END $$;

REVOKE ALL ON FUNCTION public.claim_admin_access(text) FROM public;
GRANT EXECUTE ON FUNCTION public.claim_admin_access(text) TO authenticated;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime'
      AND schemaname = 'public'
      AND tablename = 'tour_packages'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.tour_packages;
  END IF;
END;
$$;

-- ===================== LOCAL PARTNERS =====================

CREATE TABLE IF NOT EXISTS public.local_partners (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category    TEXT NOT NULL CHECK (category IN ('dining', 'stay')),
  name        TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  location    TEXT NOT NULL DEFAULT '',
  image_url   TEXT,
  website_url TEXT,
  is_active   BOOLEAN NOT NULL DEFAULT true,
  position    INTEGER NOT NULL DEFAULT 1,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.local_partners ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON public.local_partners TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.local_partners TO authenticated;

DROP POLICY IF EXISTS "Public can read active local partners" ON public.local_partners;
CREATE POLICY "Public can read active local partners"
  ON public.local_partners FOR SELECT TO anon, authenticated
  USING (is_active OR EXISTS (
    SELECT 1 FROM public.schedule_admins WHERE user_id = (SELECT auth.uid())
  ));

DROP POLICY IF EXISTS "Admins can insert local partners" ON public.local_partners;
CREATE POLICY "Admins can insert local partners"
  ON public.local_partners FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.schedule_admins WHERE user_id = (SELECT auth.uid())));

DROP POLICY IF EXISTS "Admins can update local partners" ON public.local_partners;
CREATE POLICY "Admins can update local partners"
  ON public.local_partners FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.schedule_admins WHERE user_id = (SELECT auth.uid())))
  WITH CHECK (EXISTS (SELECT 1 FROM public.schedule_admins WHERE user_id = (SELECT auth.uid())));

DROP POLICY IF EXISTS "Admins can delete local partners" ON public.local_partners;
CREATE POLICY "Admins can delete local partners"
  ON public.local_partners FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.schedule_admins WHERE user_id = (SELECT auth.uid())));

-- ===================== TOUR RESERVATIONS =====================

CREATE TABLE IF NOT EXISTS public.tour_reservations (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reservation_code TEXT NOT NULL UNIQUE,
  tour_id          TEXT NOT NULL,
  tour_name        TEXT NOT NULL,
  booking_type     TEXT NOT NULL CHECK (booking_type IN ('individual', 'package')),
  travel_date      DATE NOT NULL,
  time_slot        TEXT NOT NULL,
  party_size       INTEGER NOT NULL CHECK (party_size BETWEEN 1 AND 12),
  unit_price_idr   INTEGER NOT NULL CHECK (unit_price_idr IN (300000, 550000)),
  customer_name    TEXT NOT NULL,
  phone            TEXT NOT NULL,
  email            TEXT,
  status           TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'completed')),
  trip_days        INTEGER NOT NULL DEFAULT 1,
  reserved_tours   TEXT[] NOT NULL DEFAULT '{}',
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS tour_reservations_inventory_idx
  ON public.tour_reservations (travel_date, time_slot)
  WHERE status IN ('pending', 'approved');

ALTER TABLE public.tour_reservations ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.tour_reservations FROM anon, authenticated;

CREATE OR REPLACE FUNCTION public.get_tour_slots(p_tour_id text, p_booking_type text, p_date date)
RETURNS TABLE (slot_label text, slots_remaining integer)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE allowed_slots text[];
BEGIN
  IF p_booking_type NOT IN ('individual', 'package') THEN RAISE EXCEPTION 'INVALID_BOOKING_TYPE'; END IF;
  IF p_date < (now() AT TIME ZONE 'Asia/Jakarta')::date THEN RAISE EXCEPTION 'DATE_IN_PAST'; END IF;
  IF p_tour_id NOT IN ('ijen','djawatan','bangsring','tabuhan','pulau-merah','baluran','alas-purwo','jagir','teluk-hijau','route-south','route-west','route-north') THEN RAISE EXCEPTION 'INVALID_TOUR'; END IF;
  allowed_slots := CASE
    WHEN p_tour_id IN ('ijen','route-west') THEN array['23:30']::text[]
    WHEN p_tour_id IN ('tabuhan','bangsring','route-north') THEN array['07:30','09:00']::text[]
    WHEN p_tour_id IN ('pulau-merah','route-south') THEN array['06:30','13:00']::text[]
    ELSE array['08:00','10:00','13:00']::text[]
  END;
  RETURN QUERY
  SELECT requested.slot_label,
    CASE WHEN EXISTS (SELECT 1 FROM public.tour_reservations r WHERE r.booking_type='package'
      AND r.status IN ('pending','approved') AND p_date BETWEEN r.travel_date AND (r.travel_date + r.trip_days - 1)) THEN 0
    WHEN p_booking_type='package' AND EXISTS (SELECT 1 FROM public.tour_reservations r WHERE r.booking_type='individual'
      AND r.status IN ('pending','approved') AND r.travel_date=p_date) THEN 0
    WHEN EXISTS (SELECT 1 FROM public.tour_reservations r WHERE r.booking_type='individual'
      AND r.status='approved' AND p_date BETWEEN r.travel_date AND (r.travel_date + 1)) THEN 0
    ELSE CASE WHEN count(r.id)>0 THEN 0 ELSE 4 END END
  FROM unnest(allowed_slots) requested(slot_label)
  LEFT JOIN public.tour_reservations r ON r.travel_date=p_date
    AND r.tour_id=p_tour_id AND r.booking_type='individual' AND r.status IN ('pending','approved')
  WHERE p_date > (now() AT TIME ZONE 'Asia/Jakarta')::date OR requested.slot_label::time > (now() AT TIME ZONE 'Asia/Jakarta')::time
  GROUP BY requested.slot_label ORDER BY requested.slot_label;
END $$;

CREATE OR REPLACE FUNCTION public.get_tour_available_dates(p_tour_id text, p_booking_type text, p_start_date date, p_days integer DEFAULT 30)
RETURNS TABLE (travel_date date, available_slots integer)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE allowed_slots text[]; minimum_party_size integer;
BEGIN
  IF p_booking_type NOT IN ('individual','package') THEN RAISE EXCEPTION 'INVALID_BOOKING_TYPE'; END IF;
  IF p_days IS NULL OR p_days < 1 OR p_days > 90 THEN RAISE EXCEPTION 'INVALID_DATE_RANGE'; END IF;
  IF p_start_date < (now() AT TIME ZONE 'Asia/Jakarta')::date THEN RAISE EXCEPTION 'DATE_IN_PAST'; END IF;
  IF p_tour_id NOT IN ('ijen','djawatan','bangsring','tabuhan','pulau-merah','baluran','alas-purwo','jagir','teluk-hijau','route-south','route-west','route-north') THEN RAISE EXCEPTION 'INVALID_TOUR'; END IF;
  allowed_slots := CASE
    WHEN p_tour_id IN ('ijen','route-west') THEN array['23:30']::text[]
    WHEN p_tour_id IN ('tabuhan','bangsring','route-north') THEN array['07:30','09:00']::text[]
    WHEN p_tour_id IN ('pulau-merah','route-south') THEN array['06:30','13:00']::text[]
    ELSE array['08:00','10:00','13:00']::text[]
  END;
  minimum_party_size := CASE WHEN p_booking_type='package' THEN 4 ELSE 1 END;
  RETURN QUERY
  SELECT d.travel_date, count(*)::integer
  FROM (
    SELECT (p_start_date+g.offset_days)::date travel_date, s.slot_label,
      CASE WHEN EXISTS (SELECT 1 FROM public.tour_reservations r WHERE r.booking_type='package' AND r.status IN ('pending','approved')
        AND (p_start_date+g.offset_days)::date BETWEEN r.travel_date AND (r.travel_date+r.trip_days-1)) THEN 0
      WHEN p_booking_type='package' AND EXISTS (SELECT 1 FROM public.tour_reservations r WHERE r.booking_type='individual'
        AND r.status IN ('pending','approved') AND r.travel_date=(p_start_date+g.offset_days)::date) THEN 0
      WHEN EXISTS (SELECT 1 FROM public.tour_reservations r WHERE r.booking_type='individual' AND r.status='approved'
        AND (p_start_date+g.offset_days)::date BETWEEN r.travel_date AND (r.travel_date+1)) THEN 0
      ELSE CASE WHEN count(r.id)>0 THEN 0 ELSE 4 END END remaining
    FROM generate_series(0,p_days-1) g(offset_days) CROSS JOIN unnest(allowed_slots) s(slot_label)
    LEFT JOIN public.tour_reservations r ON r.travel_date=(p_start_date+g.offset_days)::date
      AND r.tour_id=p_tour_id AND r.booking_type='individual' AND r.status IN ('pending','approved')
    WHERE (p_start_date+g.offset_days)::date > (now() AT TIME ZONE 'Asia/Jakarta')::date
      OR s.slot_label::time > (now() AT TIME ZONE 'Asia/Jakarta')::time
    GROUP BY g.offset_days,s.slot_label
  ) d WHERE d.remaining >= minimum_party_size GROUP BY d.travel_date ORDER BY d.travel_date;
END $$;

DROP FUNCTION IF EXISTS public.create_tour_reservation(text,text,text,date,text,integer,text,text,text);
CREATE OR REPLACE FUNCTION public.create_tour_reservation(
  p_tour_id text, p_tour_name text, p_booking_type text, p_date date, p_time_slot text,
  p_party_size integer, p_customer_name text, p_phone text, p_email text DEFAULT NULL,
  p_trip_days integer DEFAULT 1, p_reserved_tours text[] DEFAULT '{}'
)
RETURNS TABLE (reservation_code text, slots_remaining integer)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE allowed_slots text[]; unit_price integer; reserved_code text; total_reserved integer; end_date date; lock_day integer;
BEGIN
  IF p_booking_type NOT IN ('individual','package') THEN RAISE EXCEPTION 'INVALID_BOOKING_TYPE'; END IF;
  IF p_tour_id NOT IN ('ijen','djawatan','bangsring','tabuhan','pulau-merah','baluran','alas-purwo','jagir','teluk-hijau','route-south','route-west','route-north') THEN RAISE EXCEPTION 'INVALID_TOUR'; END IF;
  IF p_date < (now() AT TIME ZONE 'Asia/Jakarta')::date THEN RAISE EXCEPTION 'DATE_IN_PAST'; END IF;
  IF p_trip_days IS NULL OR p_trip_days < 1 OR p_trip_days > 14 OR (p_booking_type='individual' AND p_trip_days<>1) THEN RAISE EXCEPTION 'INVALID_TRIP_LENGTH'; END IF;
  IF p_party_size IS NULL OR p_party_size < (CASE WHEN p_booking_type='package' THEN 4 ELSE 1 END) OR p_party_size>4 THEN RAISE EXCEPTION 'INVALID_PARTY_SIZE'; END IF;
  IF length(trim(coalesce(p_customer_name,'')))<2 OR length(trim(coalesce(p_phone,'')))<6 OR length(p_customer_name)>100 OR length(p_phone)>30 OR length(coalesce(p_email,''))>254 THEN RAISE EXCEPTION 'INVALID_CONTACT'; END IF;
  IF p_tour_name IS NULL OR length(trim(p_tour_name))<2 OR length(p_tour_name)>120 THEN RAISE EXCEPTION 'INVALID_TOUR_NAME'; END IF;
  allowed_slots := CASE
    WHEN p_tour_id IN ('ijen','route-west') THEN array['23:30']::text[]
    WHEN p_tour_id IN ('tabuhan','bangsring','route-north') THEN array['07:30','09:00']::text[]
    WHEN p_tour_id IN ('pulau-merah','route-south') THEN array['06:30','13:00']::text[]
    ELSE array['08:00','10:00','13:00']::text[]
  END;
  IF NOT (p_time_slot=ANY(allowed_slots)) THEN RAISE EXCEPTION 'INVALID_TIME_SLOT'; END IF;
  IF p_date=(now() AT TIME ZONE 'Asia/Jakarta')::date AND p_time_slot::time <= (now() AT TIME ZONE 'Asia/Jakarta')::time THEN RAISE EXCEPTION 'TIME_IN_PAST'; END IF;
  end_date := p_date+p_trip_days-1;
  FOR lock_day IN 0..p_trip_days-1 LOOP
    PERFORM pg_advisory_xact_lock(hashtextextended((p_date+lock_day)::text,0));
  END LOOP;
  IF EXISTS (SELECT 1 FROM public.tour_reservations r WHERE r.status IN ('pending','approved')
    AND (r.booking_type='package' OR p_booking_type='package')
    AND daterange(r.travel_date,r.travel_date+r.trip_days,'[)') && daterange(p_date,end_date+1,'[)')) THEN RAISE EXCEPTION 'DATE_BLOCKED'; END IF;
  IF p_booking_type='individual' THEN
    IF EXISTS (SELECT 1 FROM public.tour_reservations r WHERE r.status='approved' AND r.booking_type='individual'
      AND p_date BETWEEN r.travel_date AND (r.travel_date+1)) THEN RAISE EXCEPTION 'DATE_BLOCKED'; END IF;
    SELECT count(*)::integer INTO total_reserved FROM public.tour_reservations r
    WHERE r.status IN ('pending','approved') AND r.booking_type='individual' AND r.tour_id=p_tour_id AND r.travel_date=p_date;
    IF total_reserved>0 THEN RAISE EXCEPTION 'SLOT_FULL'; END IF;
    SELECT count(*)::integer INTO total_reserved FROM public.tour_reservations r
    WHERE r.status IN ('pending','approved') AND r.booking_type='individual' AND r.travel_date=p_date;
    IF total_reserved>=2 THEN RAISE EXCEPTION 'DATE_BLOCKED'; END IF;
  ELSIF EXISTS (SELECT 1 FROM public.tour_reservations r WHERE r.status IN ('pending','approved')
    AND r.booking_type='individual'
    AND ((r.travel_date BETWEEN p_date AND end_date)
      OR (r.status='approved' AND daterange(r.travel_date,r.travel_date+2,'[)') && daterange(p_date,end_date+1,'[)')))) THEN RAISE EXCEPTION 'DATE_BLOCKED';
  END IF;
  unit_price := CASE WHEN p_booking_type='package' THEN 550000 ELSE 300000 END;
  reserved_code := upper(substr(replace(gen_random_uuid()::text,'-',''),1,10));
  INSERT INTO public.tour_reservations(reservation_code,tour_id,tour_name,booking_type,travel_date,time_slot,party_size,unit_price_idr,customer_name,phone,email,status,trip_days,reserved_tours)
  VALUES(reserved_code,p_tour_id,trim(p_tour_name),p_booking_type,p_date,p_time_slot,p_party_size,unit_price,trim(p_customer_name),trim(p_phone),nullif(trim(p_email),''),'pending',p_trip_days,coalesce(p_reserved_tours,'{}'));
  RETURN QUERY SELECT reserved_code,0;
END $$;

CREATE OR REPLACE FUNCTION public.get_tour_booking_notices(p_start_date date, p_days integer DEFAULT 30)
RETURNS TABLE (reservation_code text, tour_id text, tour_name text, booking_type text, travel_date date, end_date date)
LANGUAGE SQL STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT r.reservation_code,r.tour_id,r.tour_name,r.booking_type,r.travel_date,(r.travel_date+r.trip_days-1)::date
  FROM public.tour_reservations r
  WHERE r.status='approved' AND r.travel_date < p_start_date+p_days AND r.travel_date+r.trip_days > p_start_date
  ORDER BY r.travel_date
$$;

DROP POLICY IF EXISTS "Admins can read tour reservations" ON public.tour_reservations;
CREATE POLICY "Admins can read tour reservations"
  ON public.tour_reservations FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.schedule_admins WHERE user_id = (SELECT auth.uid())));

DROP POLICY IF EXISTS "Admins can update tour reservation status" ON public.tour_reservations;
CREATE POLICY "Admins can update tour reservation status"
  ON public.tour_reservations FOR UPDATE TO authenticated
  USING (status IN ('pending','approved') AND EXISTS (SELECT 1 FROM public.schedule_admins WHERE user_id = (SELECT auth.uid())))
  WITH CHECK (status IN ('approved','rejected','completed') AND EXISTS (SELECT 1 FROM public.schedule_admins WHERE user_id = (SELECT auth.uid())));

DROP POLICY IF EXISTS "Admins can delete tour reservations" ON public.tour_reservations;
CREATE POLICY "Admins can delete tour reservations"
  ON public.tour_reservations FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.schedule_admins WHERE user_id = (SELECT auth.uid())));

GRANT SELECT ON public.tour_reservations TO authenticated;
GRANT UPDATE (status), DELETE ON public.tour_reservations TO authenticated;

REVOKE ALL ON FUNCTION public.get_tour_slots(text, text, date) FROM public;
REVOKE ALL ON FUNCTION public.get_tour_available_dates(text, text, date, integer) FROM public;
REVOKE ALL ON FUNCTION public.create_tour_reservation(text,text,text,date,text,integer,text,text,text,integer,text[]) FROM public;
REVOKE ALL ON FUNCTION public.get_tour_booking_notices(date,integer) FROM public;
GRANT EXECUTE ON FUNCTION public.get_tour_slots(text, text, date) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_tour_available_dates(text, text, date, integer) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.create_tour_reservation(text,text,text,date,text,integer,text,text,text,integer,text[]) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_tour_booking_notices(date,integer) TO anon, authenticated;

-- ===================== EXTRA DESTINATIONS =====================

CREATE TABLE IF NOT EXISTS extra_destinations (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug         TEXT UNIQUE NOT NULL,
  name         TEXT NOT NULL,
  location     TEXT NOT NULL,
  fee_idr      INTEGER NOT NULL DEFAULT 0,
  day_rate_idr INTEGER NOT NULL DEFAULT 0,
  image_url    TEXT,
  official_url TEXT,
  stay_name    TEXT,
  stay_url     TEXT,
  food_name    TEXT,
  position     INTEGER NOT NULL DEFAULT 0,
  created_at   TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS extra_destination_translations (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  destination_id UUID NOT NULL REFERENCES extra_destinations(id) ON DELETE CASCADE,
  language       TEXT NOT NULL CHECK (language IN ('en', 'id')),
  description    TEXT NOT NULL,
  stay_note      TEXT,
  dining_note    TEXT,
  UNIQUE (destination_id, language)
);

ALTER TABLE extra_destinations ENABLE ROW LEVEL SECURITY;
ALTER TABLE extra_destination_translations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "extra_destinations_public_read"
  ON extra_destinations FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "extra_destination_translations_public_read"
  ON extra_destination_translations FOR SELECT TO anon, authenticated USING (true);

GRANT INSERT, UPDATE, DELETE ON extra_destinations TO authenticated;
GRANT INSERT, UPDATE, DELETE ON extra_destination_translations TO authenticated;

DROP POLICY IF EXISTS "extra_destinations_admin_write" ON extra_destinations;
CREATE POLICY "extra_destinations_admin_write"
  ON extra_destinations FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.schedule_admins WHERE user_id = (SELECT auth.uid())))
  WITH CHECK (EXISTS (SELECT 1 FROM public.schedule_admins WHERE user_id = (SELECT auth.uid())));

DROP POLICY IF EXISTS "extra_destination_translations_admin_write" ON extra_destination_translations;
CREATE POLICY "extra_destination_translations_admin_write"
  ON extra_destination_translations FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.schedule_admins WHERE user_id = (SELECT auth.uid())))
  WITH CHECK (EXISTS (SELECT 1 FROM public.schedule_admins WHERE user_id = (SELECT auth.uid())));

-- ===================== POPULAR PACKAGES =====================

CREATE TABLE IF NOT EXISTS popular_packages (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug       TEXT UNIQUE NOT NULL,
  image_url  TEXT,
  price_idr  INTEGER NOT NULL,
  rating     NUMERIC(2,1) NOT NULL,
  reviews    INTEGER NOT NULL DEFAULT 0,
  position   INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS popular_package_translations (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  package_id UUID NOT NULL REFERENCES popular_packages(id) ON DELETE CASCADE,
  language   TEXT NOT NULL CHECK (language IN ('en', 'id')),
  title      TEXT NOT NULL,
  duration   TEXT NOT NULL,
  group_size TEXT NOT NULL,
  highlights JSONB NOT NULL DEFAULT '[]'::JSONB,
  UNIQUE (package_id, language)
);

ALTER TABLE popular_packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE popular_package_translations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "popular_packages_public_read"
  ON popular_packages FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "popular_package_translations_public_read"
  ON popular_package_translations FOR SELECT TO anon, authenticated USING (true);

-- Seed data: run scripts/seed.mjs
