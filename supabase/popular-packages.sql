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

-- ============================================================
-- SEED
-- ============================================================
INSERT INTO popular_packages (slug, image_url, price_idr, rating, reviews, position)
VALUES
  ('ngalor', '/bangsring.jpg',  1500000, 4.9, 234, 1),
  ('ngulon', '/ijen.jpg',       1500000, 4.8, 189, 2),
  ('ngidul', '/djawatan.jpg',   1500000, 5.0, 156, 3)
ON CONFLICT (slug) DO NOTHING;

-- English
INSERT INTO popular_package_translations (package_id, language, title, duration, group_size, highlights)
SELECT id, 'en', 'Ngalor Package', '4 Days', '1–5 People',
  '["Grand Watu Dodol", "Ayam Pedas", "Wongsorejo"]'::JSONB
FROM popular_packages WHERE slug = 'ngalor'
ON CONFLICT (package_id, language) DO NOTHING;

INSERT INTO popular_package_translations (package_id, language, title, duration, group_size, highlights)
SELECT id, 'en', 'Ngulon Package', '5 Days', '1–5 People',
  '["Ijen skylight", "Bobocabin"]'::JSONB
FROM popular_packages WHERE slug = 'ngulon'
ON CONFLICT (package_id, language) DO NOTHING;

INSERT INTO popular_package_translations (package_id, language, title, duration, group_size, highlights)
SELECT id, 'en', 'Ngidul Package', '6 Days', '1–5 People',
  '["Warung Mbok Sul (WSL)", "Kohay Coffee", "Ngorongoro", "Amboseli"]'::JSONB
FROM popular_packages WHERE slug = 'ngidul'
ON CONFLICT (package_id, language) DO NOTHING;

-- Indonesian
INSERT INTO popular_package_translations (package_id, language, title, duration, group_size, highlights)
SELECT id, 'id', 'Paket Ngalor', '4 Hari', '1–5 Orang',
  '["Grand Watu Dodol", "Ayam Pedas", "Wongsorejo"]'::JSONB
FROM popular_packages WHERE slug = 'ngalor'
ON CONFLICT (package_id, language) DO NOTHING;

INSERT INTO popular_package_translations (package_id, language, title, duration, group_size, highlights)
SELECT id, 'id', 'Paket Ngulon', '5 Hari', '1–5 Orang',
  '["Ijen skylight", "Bobocabin"]'::JSONB
FROM popular_packages WHERE slug = 'ngulon'
ON CONFLICT (package_id, language) DO NOTHING;

INSERT INTO popular_package_translations (package_id, language, title, duration, group_size, highlights)
SELECT id, 'id', 'Paket Ngidul', '6 Hari', '1–5 Orang',
  '["Warung Mbok Sul (WSL)", "Kohay Coffee", "Ngorongoro", "Amboseli"]'::JSONB
FROM popular_packages WHERE slug = 'ngidul'
ON CONFLICT (package_id, language) DO NOTHING;
