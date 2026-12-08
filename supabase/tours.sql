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

-- ============================================================
-- SEED: 6 tours
-- ============================================================
INSERT INTO tours (slug, duration_hours, difficulty, price_idr, max_people, rating, image_url, position)
VALUES
  ('ijen',       10, 'Moderate',  300000, 5, 4.8, 'https://res.cloudinary.com/dakazrysy/image/upload/v1796728916/tours/ijen.jpg',       1),
  ('djawatan',    6, 'Easy',      250000, 5, 4.8, 'https://res.cloudinary.com/dakazrysy/image/upload/v1796728918/tours/djawatan.jpg',   2),
  ('bangsring',   8, 'Easy',      300000, 5, 4.7, 'https://res.cloudinary.com/dakazrysy/image/upload/v1796728919/tours/bangsring.jpg',  3),
  ('teluk-hijau',15, 'Moderate',  300000, 5, 4.9, 'https://res.cloudinary.com/dakazrysy/image/upload/v1796728920/tours/teluk-hijau.jpg',4),
  ('tabuhan',     7, 'Easy',      300000, 5, 4.8, 'https://res.cloudinary.com/dakazrysy/image/upload/v1796728922/tours/tabuhan.jpg',    5),
  ('pulau-merah',10, 'Easy',      250000, 5, 4.7, 'https://res.cloudinary.com/dakazrysy/image/upload/v1796728922/tours/pulau-merah.jpg',6)
ON CONFLICT (slug) DO NOTHING;

-- ============================================================
-- SEED: English translations
-- ============================================================
INSERT INTO tour_translations (tour_id, language, title, description)
SELECT id, 'en', 'Ijen Crater',
  'Discover the spectacular Ijen Crater in Banyuwangi, famous for its rare blue fire, dramatic volcanic landscape, and stunning turquoise crater lake.'
FROM tours WHERE slug = 'ijen'
ON CONFLICT (tour_id, language) DO NOTHING;

INSERT INTO tour_translations (tour_id, language, title, description)
SELECT id, 'en', 'Djawatan Forest',
  'Explore the magical Djawatan Forest in Benculuk, Banyuwangi, surrounded by enormous old trembesi trees and a peaceful natural atmosphere.'
FROM tours WHERE slug = 'djawatan'
ON CONFLICT (tour_id, language) DO NOTHING;

INSERT INTO tour_translations (tour_id, language, title, description)
SELECT id, 'en', 'Bangsring Beach',
  'Enjoy the beautiful coastal scenery of Bangsring Beach, known for clear seawater, snorkeling opportunities, and marine activities.'
FROM tours WHERE slug = 'bangsring'
ON CONFLICT (tour_id, language) DO NOTHING;

INSERT INTO tour_translations (tour_id, language, title, description)
SELECT id, 'en', 'Teluk Hijau (Green Bay)',
  'Discover Teluk Hijau, also known as Green Bay, a beautiful hidden beach within Meru Betiri National Park in Banyuwangi, East Java.'
FROM tours WHERE slug = 'teluk-hijau'
ON CONFLICT (tour_id, language) DO NOTHING;

INSERT INTO tour_translations (tour_id, language, title, description)
SELECT id, 'en', 'Tabuhan Island',
  'Take a boat from the Bangsring coast to Tabuhan Island for a day of clear water, beach time and snorkeling.'
FROM tours WHERE slug = 'tabuhan'
ON CONFLICT (tour_id, language) DO NOTHING;

INSERT INTO tour_translations (tour_id, language, title, description)
SELECT id, 'en', 'Pulau Merah',
  'Spend a full day at Pulau Merah, a south-coast beach known for its red offshore hill and sunset views.'
FROM tours WHERE slug = 'pulau-merah'
ON CONFLICT (tour_id, language) DO NOTHING;

-- ============================================================
-- SEED: Indonesian translations
-- ============================================================
INSERT INTO tour_translations (tour_id, language, title, description)
SELECT id, 'id', 'Kawah Ijen',
  'Jelajahi Kawah Ijen di Banyuwangi yang terkenal dengan api biru langka, lanskap vulkanik dramatis, dan danau kawah berwarna toska.'
FROM tours WHERE slug = 'ijen'
ON CONFLICT (tour_id, language) DO NOTHING;

INSERT INTO tour_translations (tour_id, language, title, description)
SELECT id, 'id', 'Hutan Djawatan',
  'Jelajahi Hutan Djawatan di Benculuk, Banyuwangi, dengan pepohonan trembesi tua yang besar dan suasana alam yang menenangkan.'
FROM tours WHERE slug = 'djawatan'
ON CONFLICT (tour_id, language) DO NOTHING;

INSERT INTO tour_translations (tour_id, language, title, description)
SELECT id, 'id', 'Pantai Bangsring',
  'Nikmati pemandangan pesisir Pantai Bangsring yang indah, air laut jernih, kesempatan snorkeling, dan beragam aktivitas bahari.'
FROM tours WHERE slug = 'bangsring'
ON CONFLICT (tour_id, language) DO NOTHING;

INSERT INTO tour_translations (tour_id, language, title, description)
SELECT id, 'id', 'Teluk Hijau',
  'Temukan Teluk Hijau, pantai tersembunyi yang indah di Taman Nasional Meru Betiri, Banyuwangi, Jawa Timur.'
FROM tours WHERE slug = 'teluk-hijau'
ON CONFLICT (tour_id, language) DO NOTHING;

INSERT INTO tour_translations (tour_id, language, title, description)
SELECT id, 'id', 'Pulau Tabuhan',
  'Menyeberang dari pesisir Bangsring ke Pulau Tabuhan untuk menikmati pantai, air jernih, dan snorkeling.'
FROM tours WHERE slug = 'tabuhan'
ON CONFLICT (tour_id, language) DO NOTHING;

INSERT INTO tour_translations (tour_id, language, title, description)
SELECT id, 'id', 'Pulau Merah',
  'Nikmati wisata sehari penuh di Pantai Pulau Merah, pesisir selatan Banyuwangi yang terkenal dengan bukit merah dan pemandangan senja.'
FROM tours WHERE slug = 'pulau-merah'
ON CONFLICT (tour_id, language) DO NOTHING;

-- ============================================================
-- SEED: English itinerary — Ijen
-- ============================================================
INSERT INTO tour_itinerary_items (tour_id, language, position, item)
SELECT t.id, 'en', n.pos, n.item FROM tours t,
(VALUES
  (1, '00:00 — Hotel pickup in Banyuwangi (suggested time; confirm with your guide)'),
  (2, '01:30 — Arrive at Paltuding, check tickets and health documents, and prepare safety equipment'),
  (3, '02:00 — Enter the trail when the official hiking gate opens'),
  (4, '02:00–05:30 — Guided ascent; crater access depends on current safety instructions'),
  (5, '05:30–07:00 — Viewpoint and sunrise, subject to weather and access rules'),
  (6, '07:00–08:30 — Descend and have the included meal'),
  (7, '08:30–10:00 — Return to Banyuwangi (estimated; traffic may change arrival time)')
) AS n(pos, item) WHERE t.slug = 'ijen'
ON CONFLICT (tour_id, language, position) DO NOTHING;

-- ============================================================
-- SEED: Indonesian itinerary — Kawah Ijen
-- ============================================================
INSERT INTO tour_itinerary_items (tour_id, language, position, item)
SELECT t.id, 'id', n.pos, n.item FROM tours t,
(VALUES
  (1, '23.30 — Penjemputan di hotel atau homestay'),
  (2, '00.30 — Tiba di Paltuding'),
  (3, '01.00 — Pembagian perlengkapan untuk mendaki'),
  (4, '01.30–02.00 — Persiapan mendaki'),
  (5, '02.00–05.30 — Memasuki rute pendakian, menikmati suasana perjalanan, dan berfoto'),
  (6, '06.30–07.00 — Turun'),
  (7, '07.00–08.00 — Istirahat, makan, dan coffee break'),
  (8, '08.30–09.00 — Kembali ke penginapan (hotel atau homestay)')
) AS n(pos, item) WHERE t.slug = 'ijen'
ON CONFLICT (tour_id, language, position) DO NOTHING;

-- ============================================================
-- SEED: English itinerary — Djawatan
-- ============================================================
INSERT INTO tour_itinerary_items (tour_id, language, position, item)
SELECT t.id, 'en', n.pos, n.item FROM tours t,
(VALUES
  (1, '08:00 — Pickup in Banyuwangi'),
  (2, '09:30 — Arrive at Djawatan and enter the forest'),
  (3, '10:00–12:00 — Explore the trembesi trees and photo spots'),
  (4, '12:00–13:00 — Included meal'),
  (5, '13:00–14:00 — Free time and return preparation'),
  (6, '14:00–15:30 — Return to Banyuwangi (estimated)')
) AS n(pos, item) WHERE t.slug = 'djawatan'
ON CONFLICT (tour_id, language, position) DO NOTHING;

-- SEED: Indonesian itinerary — Djawatan
INSERT INTO tour_itinerary_items (tour_id, language, position, item)
SELECT t.id, 'id', n.pos, n.item FROM tours t,
(VALUES
  (1, '09.00 — Penjemputan di hotel atau homestay'),
  (2, '10.00 — Tiba di Djawatan'),
  (3, '10.00–14.00 — Waktu bermain dan berfoto di Djawatan'),
  (4, '14.30 — Makan dan coffee break'),
  (5, '15.00 — Berangkat menuju penginapan (hotel atau homestay)')
) AS n(pos, item) WHERE t.slug = 'djawatan'
ON CONFLICT (tour_id, language, position) DO NOTHING;

-- ============================================================
-- SEED: English itinerary — Bangsring
-- ============================================================
INSERT INTO tour_itinerary_items (tour_id, language, position, item)
SELECT t.id, 'en', n.pos, n.item FROM tours t,
(VALUES
  (1, '07:30 — Pickup in Banyuwangi'),
  (2, '08:30 — Arrive, check in and prepare for activities'),
  (3, '09:00–11:30 — Beach, conservation area and optional snorkeling'),
  (4, '11:30–12:30 — Lunch break (meal at own expense)'),
  (5, '12:30–14:30 — Continue exploring; boat and water activities depend on availability'),
  (6, '14:30–16:00 — Return to Banyuwangi (estimated; site operating hours may change)')
) AS n(pos, item) WHERE t.slug = 'bangsring'
ON CONFLICT (tour_id, language, position) DO NOTHING;

-- SEED: Indonesian itinerary — Bangsring
INSERT INTO tour_itinerary_items (tour_id, language, position, item)
SELECT t.id, 'id', n.pos, n.item FROM tours t,
(VALUES
  (1, '09.00 — Penjemputan di hotel atau homestay'),
  (2, '10.30 — Tiba di Bangsring'),
  (3, '10.30–10.45 — Pembagian alat berenang'),
  (4, '11.00–11.30 — Naik perahu menuju rumah apung'),
  (5, '12.00 — Tiba di rumah apung, waktu bermain dan berfoto'),
  (6, '14.00 — Makan dan coffee break'),
  (7, '14.30–15.30 — Waktu bebas untuk melanjutkan kegiatan'),
  (8, '16.00–16.30 — Kembali dan bersih-bersih'),
  (9, '17.00 — Berangkat menuju penginapan (hotel atau homestay)')
) AS n(pos, item) WHERE t.slug = 'bangsring'
ON CONFLICT (tour_id, language, position) DO NOTHING;

-- ============================================================
-- SEED: English itinerary — Teluk Hijau
-- ============================================================
INSERT INTO tour_itinerary_items (tour_id, language, position, item)
SELECT t.id, 'en', n.pos, n.item FROM tours t,
(VALUES
  (1, '05:00 — Pickup in Banyuwangi for the long drive to Rajegwesi (estimated)'),
  (2, '10:00 — Arrive at Rajegwesi, arrange park entry and confirm local access'),
  (3, '10:30–11:00 — Reach Teluk Hijau by local boat (~20 min, weather permitting) or land trail (~1 hour)'),
  (4, '11:00–13:00 — Enjoy the beach, waterfall and free time'),
  (5, '13:00–14:00 — Rest and meal break (meal at own expense)'),
  (6, '14:00–15:00 — Return to Rajegwesi by the agreed boat or trail'),
  (7, '15:00–20:00 — Drive back to Banyuwangi (estimated; road conditions may change timing)')
) AS n(pos, item) WHERE t.slug = 'teluk-hijau'
ON CONFLICT (tour_id, language, position) DO NOTHING;

-- SEED: Indonesian itinerary — Teluk Hijau
INSERT INTO tour_itinerary_items (tour_id, language, position, item)
SELECT t.id, 'id', n.pos, n.item FROM tours t,
(VALUES
  (1, '05.00 — Penjemputan di Banyuwangi untuk perjalanan jauh ke Rajegwesi (estimasi)'),
  (2, '10.00 — Tiba di Rajegwesi, mengurus izin masuk dan konfirmasi akses lokal'),
  (3, '10.30–11.00 — Perjalanan ke Teluk Hijau dengan perahu lokal (~20 menit, tergantung cuaca) atau jalur darat (~1 jam)'),
  (4, '11.00–13.00 — Menikmati pantai, air terjun, dan waktu bebas'),
  (5, '13.00–14.00 — Istirahat dan makan (biaya sendiri)'),
  (6, '14.00–15.00 — Kembali ke Rajegwesi dengan perahu atau jalur yang disepakati'),
  (7, '15.00–20.00 — Kembali ke Banyuwangi (estimasi; kondisi jalan dapat mempengaruhi waktu)')
) AS n(pos, item) WHERE t.slug = 'teluk-hijau'
ON CONFLICT (tour_id, language, position) DO NOTHING;

-- ============================================================
-- SEED: English itinerary — Tabuhan
-- ============================================================
INSERT INTO tour_itinerary_items (tour_id, language, position, item)
SELECT t.id, 'en', n.pos, n.item FROM tours t,
(VALUES
  (1, '07:30 — Pickup in Banyuwangi and drive to Kampe Beach at Bangsring'),
  (2, '08:30 — Check in, confirm sea conditions and prepare snorkeling equipment'),
  (3, '09:00 — Boat transfer to Tabuhan Island (departure depends on weather and sea conditions)'),
  (4, '09:30–12:00 — Beach time and snorkeling with provided equipment'),
  (5, '12:00–13:00 — Included meal and rest on the island'),
  (6, '13:00 — Return boat to Kampe Beach'),
  (7, '14:00–15:00 — Return to Banyuwangi (estimated)')
) AS n(pos, item) WHERE t.slug = 'tabuhan'
ON CONFLICT (tour_id, language, position) DO NOTHING;

-- SEED: Indonesian itinerary — Tabuhan
INSERT INTO tour_itinerary_items (tour_id, language, position, item)
SELECT t.id, 'id', n.pos, n.item FROM tours t,
(VALUES
  (1, '07.30 — Penjemputan di Banyuwangi dan perjalanan ke Pantai Kampe, Bangsring'),
  (2, '09.00 — Tiba di Pulau Tabuhan dengan perahu (bergantung pada cuaca dan kondisi laut)'),
  (3, '09.30–12.00 — Waktu di pantai dan snorkeling dengan perlengkapan yang disediakan'),
  (4, '12.00–13.00 — Makan dan istirahat di Pulau Tabuhan'),
  (5, '13.00 — Kembali dengan perahu ke Pantai Kampe'),
  (6, '14.00–15.00 — Kembali ke Banyuwangi (perkiraan)')
) AS n(pos, item) WHERE t.slug = 'tabuhan'
ON CONFLICT (tour_id, language, position) DO NOTHING;

-- ============================================================
-- SEED: English itinerary — Pulau Merah
-- ============================================================
INSERT INTO tour_itinerary_items (tour_id, language, position, item)
SELECT t.id, 'en', n.pos, n.item FROM tours t,
(VALUES
  (1, '07:00 — Pickup in Banyuwangi'),
  (2, '07:00–10:00 — Drive to Pulau Merah (estimated; traffic may change travel time)'),
  (3, '10:00–12:00 — Beach visit and free time'),
  (4, '12:00–13:00 — Included meal'),
  (5, '13:00–15:30 — Relax, explore the shoreline and enjoy the view'),
  (6, '15:30–18:30 — Return to Banyuwangi (estimated)')
) AS n(pos, item) WHERE t.slug = 'pulau-merah'
ON CONFLICT (tour_id, language, position) DO NOTHING;

-- SEED: Indonesian itinerary — Pulau Merah
INSERT INTO tour_itinerary_items (tour_id, language, position, item)
SELECT t.id, 'id', n.pos, n.item FROM tours t,
(VALUES
  (1, '09.00 — Penjemputan di hotel atau homestay'),
  (2, '10.00–11.30 — Makan dan coffee break di kedai kopi rekomendasi'),
  (3, '12.00 — Berangkat menuju Pulau Merah'),
  (4, '13.00 — Tiba di Pulau Merah'),
  (5, '13.30–16.00 — Waktu bermain di tepi pantai dan menikmati sunset'),
  (6, '16.30–17.00 — Bersih-bersih dan berangkat menuju penginapan (hotel atau homestay)')
) AS n(pos, item) WHERE t.slug = 'pulau-merah'
ON CONFLICT (tour_id, language, position) DO NOTHING;

-- ============================================================
-- SEED: Included items — English
-- ============================================================
INSERT INTO tour_included_items (tour_id, language, position, item)
SELECT t.id, 'en', n.pos, n.item FROM tours t,
(VALUES
  (1, 'Entrance ticket'),
  (2, 'Health certificate'),
  (3, 'Meal'),
  (4, 'Flashlight'),
  (5, 'Gas mask'),
  (6, 'Hiking pole')
) AS n(pos, item) WHERE t.slug = 'ijen'
ON CONFLICT (tour_id, language, position) DO NOTHING;

INSERT INTO tour_included_items (tour_id, language, position, item)
SELECT t.id, 'en', n.pos, n.item FROM tours t,
(VALUES (1, 'Djawatan entrance ticket'), (2, 'Meal')) AS n(pos, item)
WHERE t.slug = 'djawatan'
ON CONFLICT (tour_id, language, position) DO NOTHING;

INSERT INTO tour_included_items (tour_id, language, position, item)
SELECT t.id, 'en', n.pos, n.item FROM tours t,
(VALUES
  (1, 'Local guide'),
  (2, 'Transportation'),
  (3, 'Drinking water'),
  (4, 'Travel assistance')
) AS n(pos, item) WHERE t.slug = 'bangsring'
ON CONFLICT (tour_id, language, position) DO NOTHING;

INSERT INTO tour_included_items (tour_id, language, position, item)
SELECT t.id, 'en', n.pos, n.item FROM tours t,
(VALUES
  (1, 'Local guide'),
  (2, 'Transportation'),
  (3, 'Drinking water'),
  (4, 'Travel assistance')
) AS n(pos, item) WHERE t.slug = 'teluk-hijau'
ON CONFLICT (tour_id, language, position) DO NOTHING;

INSERT INTO tour_included_items (tour_id, language, position, item)
SELECT t.id, 'en', n.pos, n.item FROM tours t,
(VALUES
  (1, 'Tabuhan entrance ticket'),
  (2, 'Return boat / sampan transfer'),
  (3, 'Meal'),
  (4, 'Snorkeling equipment')
) AS n(pos, item) WHERE t.slug = 'tabuhan'
ON CONFLICT (tour_id, language, position) DO NOTHING;

INSERT INTO tour_included_items (tour_id, language, position, item)
SELECT t.id, 'en', n.pos, n.item FROM tours t,
(VALUES (1, 'Pulau Merah entrance ticket'), (2, 'Meal')) AS n(pos, item)
WHERE t.slug = 'pulau-merah'
ON CONFLICT (tour_id, language, position) DO NOTHING;

-- ============================================================
-- SEED: Included items — Indonesian
-- ============================================================
INSERT INTO tour_included_items (tour_id, language, position, item)
SELECT t.id, 'id', n.pos, n.item FROM tours t,
(VALUES
  (1, 'Tiket masuk Ijen'),
  (2, 'Surat keterangan kesehatan'),
  (3, 'Makan'),
  (4, 'Senter'),
  (5, 'Masker gas'),
  (6, 'Tongkat daki')
) AS n(pos, item) WHERE t.slug = 'ijen'
ON CONFLICT (tour_id, language, position) DO NOTHING;

INSERT INTO tour_included_items (tour_id, language, position, item)
SELECT t.id, 'id', n.pos, n.item FROM tours t,
(VALUES (1, 'Tiket masuk Djawatan'), (2, 'Makan')) AS n(pos, item)
WHERE t.slug = 'djawatan'
ON CONFLICT (tour_id, language, position) DO NOTHING;

INSERT INTO tour_included_items (tour_id, language, position, item)
SELECT t.id, 'id', n.pos, n.item FROM tours t,
(VALUES
  (1, 'Pemandu lokal profesional'),
  (2, 'Transportasi'),
  (3, 'Air minum'),
  (4, 'Bantuan perjalanan')
) AS n(pos, item) WHERE t.slug = 'bangsring'
ON CONFLICT (tour_id, language, position) DO NOTHING;

INSERT INTO tour_included_items (tour_id, language, position, item)
SELECT t.id, 'id', n.pos, n.item FROM tours t,
(VALUES
  (1, 'Pemandu lokal profesional'),
  (2, 'Transportasi'),
  (3, 'Air minum'),
  (4, 'Bantuan perjalanan')
) AS n(pos, item) WHERE t.slug = 'teluk-hijau'
ON CONFLICT (tour_id, language, position) DO NOTHING;

INSERT INTO tour_included_items (tour_id, language, position, item)
SELECT t.id, 'id', n.pos, n.item FROM tours t,
(VALUES
  (1, 'Tiket masuk Pulau Tabuhan'),
  (2, 'Perahu/sampan pulang-pergi'),
  (3, 'Makan'),
  (4, 'Alat selam/snorkeling')
) AS n(pos, item) WHERE t.slug = 'tabuhan'
ON CONFLICT (tour_id, language, position) DO NOTHING;

INSERT INTO tour_included_items (tour_id, language, position, item)
SELECT t.id, 'id', n.pos, n.item FROM tours t,
(VALUES (1, 'Tiket masuk Pulau Merah'), (2, 'Makan')) AS n(pos, item)
WHERE t.slug = 'pulau-merah'
ON CONFLICT (tour_id, language, position) DO NOTHING;
