-- Popular packages: curated multi-day bundle packages shown on the homepage.
-- Data is currently hardcoded in components/popular-packages.tsx (unused component).
-- Run this seeder if you plan to activate that component or build a Supabase-backed version.

CREATE TABLE IF NOT EXISTS popular_packages (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug        TEXT UNIQUE NOT NULL,
  image_url   TEXT,
  price_idr   INTEGER NOT NULL,
  rating      NUMERIC(2,1) NOT NULL,
  reviews     INTEGER NOT NULL DEFAULT 0,
  position    INTEGER NOT NULL DEFAULT 0,
  created_at  TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS popular_package_translations (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  package_id  UUID NOT NULL REFERENCES popular_packages(id) ON DELETE CASCADE,
  language    TEXT NOT NULL CHECK (language IN ('en', 'id')),
  title       TEXT NOT NULL,
  duration    TEXT NOT NULL,
  group_size  TEXT NOT NULL,
  highlights  JSONB NOT NULL DEFAULT '[]'::JSONB,
  UNIQUE (package_id, language)
);

-- RLS
ALTER TABLE popular_packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE popular_package_translations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "popular_packages_public_read"
  ON popular_packages FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "popular_package_translations_public_read"
  ON popular_package_translations FOR SELECT TO anon, authenticated USING (true);

-- Seed data: run scripts/seed.mjs
