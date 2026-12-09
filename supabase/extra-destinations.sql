-- Extra destinations: day-trip spots beyond the 6 main featured tours.
-- These are independent attractions in and around Banyuwangi with their
-- own entrance fees, recommended stays and dining, and official URLs.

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
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  destination_id  UUID NOT NULL REFERENCES extra_destinations(id) ON DELETE CASCADE,
  language        TEXT NOT NULL CHECK (language IN ('en', 'id')),
  description     TEXT NOT NULL,
  stay_note       TEXT,
  dining_note     TEXT,
  UNIQUE (destination_id, language)
);

-- RLS
ALTER TABLE extra_destinations ENABLE ROW LEVEL SECURITY;
ALTER TABLE extra_destination_translations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "extra_destinations_public_read"
  ON extra_destinations FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "extra_destination_translations_public_read"
  ON extra_destination_translations FOR SELECT TO anon, authenticated USING (true);

-- Seed data: run scripts/seed.mjs
