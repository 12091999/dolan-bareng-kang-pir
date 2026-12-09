-- Tours: main table
CREATE TABLE IF NOT EXISTS tours (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug        TEXT UNIQUE NOT NULL,
  duration_hours INTEGER NOT NULL,
  difficulty  TEXT NOT NULL CHECK (difficulty IN ('Easy', 'Moderate', 'Challenging')),
  price_idr   INTEGER NOT NULL,
  max_people  INTEGER NOT NULL DEFAULT 5,
  rating      NUMERIC(2,1) NOT NULL,
  image_url   TEXT,
  position    INTEGER NOT NULL DEFAULT 0,
  created_at  TIMESTAMPTZ DEFAULT now()
);

-- Tour bilingual translations (title + description)
CREATE TABLE IF NOT EXISTS tour_translations (
  id       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tour_id  UUID NOT NULL REFERENCES tours(id) ON DELETE CASCADE,
  language TEXT NOT NULL CHECK (language IN ('en', 'id')),
  title       TEXT NOT NULL,
  description TEXT NOT NULL,
  UNIQUE(tour_id, language)
);

-- Tour itinerary items
CREATE TABLE IF NOT EXISTS tour_itinerary_items (
  id       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tour_id  UUID NOT NULL REFERENCES tours(id) ON DELETE CASCADE,
  language TEXT NOT NULL CHECK (language IN ('en', 'id')),
  position INTEGER NOT NULL,
  item     TEXT NOT NULL,
  UNIQUE (tour_id, language, position)
);

-- Tour included items
CREATE TABLE IF NOT EXISTS tour_included_items (
  id       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tour_id  UUID NOT NULL REFERENCES tours(id) ON DELETE CASCADE,
  language TEXT NOT NULL CHECK (language IN ('en', 'id')),
  position INTEGER NOT NULL,
  item     TEXT NOT NULL,
  UNIQUE (tour_id, language, position)
);

-- RLS
ALTER TABLE tours ENABLE ROW LEVEL SECURITY;
ALTER TABLE tour_translations ENABLE ROW LEVEL SECURITY;
ALTER TABLE tour_itinerary_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE tour_included_items ENABLE ROW LEVEL SECURITY;

-- Public read policies
CREATE POLICY "tours_public_read"
  ON tours FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "tour_translations_public_read"
  ON tour_translations FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "tour_itinerary_items_public_read"
  ON tour_itinerary_items FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "tour_included_items_public_read"
  ON tour_included_items FOR SELECT TO anon, authenticated USING (true);

-- Seed data: run scripts/seed.mjs
