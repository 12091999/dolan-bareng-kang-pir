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

-- ============================================================
-- SEED: extra destinations
-- ============================================================
INSERT INTO extra_destinations (slug, name, location, fee_idr, day_rate_idr, image_url, official_url, stay_name, stay_url, food_name, position)
VALUES
  ('pulau-merah-extra', 'Pulau Merah',          'Pesanggaran, Banyuwangi',  10000,  250000,
   'https://res.cloudinary.com/dakazrysy/image/upload/v1796728922/tours/pulau-merah.jpg',
   'https://sisparnas.kemenpar.go.id/p/68539',
   'The Wisma Pulau Merah', 'https://redislandwisma.com/',
   'Wisma Bar & Restaurant', 1),

  ('baluran',           'Baluran National Park', 'Situbondo, East Java',    205000, 300000,
   'https://res.cloudinary.com/dakazrysy/image/upload/v1796728924/tours/baluran.jpg',
   'https://tnbaluran.ksdae.kehutanan.go.id/tiket',
   'RedDoorz near Baluran National Park / Grand Baluran Villa',
   'https://www.traveloka.com/id-id/hotel/indonesia/landmark/polsek-wongsorejo-91607407739105',
   'RM Valentine, Wongsorejo', 2),

  ('alas-purwo',        'Alas Purwo & G-Land',   'Tegaldlimo, Banyuwangi',  150000, 300000,
   'https://res.cloudinary.com/dakazrysy/image/upload/v1796728918/tours/djawatan.jpg',
   'https://tnalaspurwo.org/',
   'Jawa Jiwa G-Land', 'https://jawajiwa.com/',
   'Jawa Jiwa G-Land resort dining', 3),

  ('jagir-waterfall',   'Jagir Waterfall',        'Glagah, Banyuwangi',       5000,  300000,
   'https://res.cloudinary.com/dakazrysy/image/upload/v1796728925/tours/jagir-waterfall.jpg',
   'https://jadesta.kemenpar.go.id/atraksi/air_terjun_jagir',
   'Herry''s Guesthouse / Lintang Luku Tent Resort',
   'https://www.tripadvisor.co.id/HotelsNear-g317103-d15197910-Jagir_Waterfall-Banyuwangi_East_Java_Java.html',
   'The Osing Bamboo Restaurant', 4),

  ('teluk-hijau-extra', 'Teluk Hijau',            'Meru Betiri, Banyuwangi',  10000,  300000,
   'https://res.cloudinary.com/dakazrysy/image/upload/v1796728920/tours/teluk-hijau.jpg',
   'https://merubetiri.id/',
   'Penginapan lokal Pesanggaran',
   'https://www.google.com/maps/search/hotel+Pesanggaran+Banyuwangi',
   'Warung lokal Pesanggaran', 5)

ON CONFLICT (slug) DO NOTHING;

-- ============================================================
-- SEED: English translations
-- ============================================================
INSERT INTO extra_destination_translations (destination_id, language, description, stay_note, dining_note)
SELECT d.id, 'en',
  'A south-coast beach known for its red offshore hill, surf breaks and beautiful sunsets. A relaxed day out for beach lovers and beginner surfers.',
  'The Wisma Pulau Merah is a beachside homestay; room listings start around IDR 300,000 per night. Confirm current rates.',
  'Wisma Bar & Restaurant serves Indonesian and Javanese dishes, with Western, Chinese and Japanese options too.'
FROM extra_destinations d WHERE d.slug = 'pulau-merah-extra'
ON CONFLICT (destination_id, language) DO NOTHING;

INSERT INTO extra_destination_translations (destination_id, language, description, stay_note, dining_note)
SELECT d.id, 'en',
  'Explore Bekol savanna, dry forest, wildlife and Bama Beach in this national park. Baluran is in neighbouring Situbondo, on the route between Banyuwangi and Surabaya.',
  'RedDoorz near Baluran National Park or Grand Baluran Villa in Wonorejo are practical bases near the park entrance.',
  'RM Valentine in Wongsorejo is a convenient Indonesian-food stop; Warung Asri is another option near the park entrance.'
FROM extra_destinations d WHERE d.slug = 'baluran'
ON CONFLICT (destination_id, language) DO NOTHING;

INSERT INTO extra_destination_translations (destination_id, language, description, stay_note, dining_note)
SELECT d.id, 'en',
  'A vast lowland rainforest reserve with Sadengan savanna, ancient forest, secluded beaches and the famous G-Land surf break.',
  'Jawa Jiwa G-Land offers glamping, bungalows and apartments in the Alas Purwo area. Book and confirm access in advance.',
  'Jawa Jiwa G-Land is the closest resort dining option. Confirm meal arrangements before entering the park.'
FROM extra_destinations d WHERE d.slug = 'alas-purwo'
ON CONFLICT (destination_id, language) DO NOTHING;

INSERT INTO extra_destination_translations (destination_id, language, description, stay_note, dining_note)
SELECT d.id, 'en',
  'A refreshing stop near Glagah with three waterfalls, clear pools and forest scenery, close to the Ijen highlands.',
  'Herry''s Guesthouse and Lintang Luku Tent Resort are options around Glagah and Licin, near Jagir and Ijen.',
  'The Osing Bamboo Restaurant serves Indonesian food and seafood. Small local warungs also operate around the waterfall village.'
FROM extra_destinations d WHERE d.slug = 'jagir-waterfall'
ON CONFLICT (destination_id, language) DO NOTHING;

INSERT INTO extra_destination_translations (destination_id, language, description, stay_note, dining_note)
SELECT d.id, 'en',
  'A hidden bay inside Meru Betiri National Park, with clear green water, a natural beach and an exclusive trip to the southern coast.',
  'Local guesthouses in Pesanggaran are the nearest option; confirm availability before travelling.',
  'Small local warungs in Pesanggaran serve basic Indonesian meals near the park access point.'
FROM extra_destinations d WHERE d.slug = 'teluk-hijau-extra'
ON CONFLICT (destination_id, language) DO NOTHING;

-- ============================================================
-- SEED: Indonesian translations
-- ============================================================
INSERT INTO extra_destination_translations (destination_id, language, description, stay_note, dining_note)
SELECT d.id, 'id',
  'Pantai di pesisir selatan dengan bukit kecil kemerahan, ombak untuk berselancar, dan pemandangan matahari terbenam.',
  'The Wisma Pulau Merah adalah homestay dekat pantai; harga kamar yang tercantum mulai sekitar Rp300.000 per malam. Konfirmasikan tarif terbaru.',
  'Wisma Bar & Restaurant menyajikan hidangan Indonesia dan Jawa, serta menu Barat, Tiongkok, dan Jepang.'
FROM extra_destinations d WHERE d.slug = 'pulau-merah-extra'
ON CONFLICT (destination_id, language) DO NOTHING;

INSERT INTO extra_destination_translations (destination_id, language, description, stay_note, dining_note)
SELECT d.id, 'id',
  'Jelajahi Savana Bekol, hutan kering, satwa liar, dan Pantai Bama. Baluran berada di Situbondo, dekat jalur Banyuwangi.',
  'RedDoorz near Baluran National Park atau Grand Baluran Villa di Wonorejo dekat dengan pintu masuk taman nasional.',
  'RM Valentine di Wongsorejo cocok untuk singgah makan; Warung Asri juga dekat pintu masuk taman nasional.'
FROM extra_destinations d WHERE d.slug = 'baluran'
ON CONFLICT (destination_id, language) DO NOTHING;

INSERT INTO extra_destination_translations (destination_id, language, description, stay_note, dining_note)
SELECT d.id, 'id',
  'Kawasan hutan hujan dengan Savana Sadengan, hutan alami, pantai terpencil, dan ombak selancar G-Land.',
  'Jawa Jiwa G-Land menyediakan glamping, bungalow, dan apartemen di kawasan Alas Purwo. Pesan dan konfirmasikan akses lebih awal.',
  'Jawa Jiwa G-Land adalah pilihan makan terdekat di area resort. Konfirmasikan pengaturan makan sebelum masuk taman.'
FROM extra_destinations d WHERE d.slug = 'alas-purwo'
ON CONFLICT (destination_id, language) DO NOTHING;

INSERT INTO extra_destination_translations (destination_id, language, description, stay_note, dining_note)
SELECT d.id, 'id',
  'Wisata alam dekat Glagah dengan tiga air terjun, kolam jernih, dan suasana hutan di kaki kawasan Ijen.',
  'Herry''s Guesthouse dan Lintang Luku Tent Resort berada di sekitar Glagah dan Licin, dekat Jagir dan Ijen.',
  'The Osing Bamboo Restaurant menyajikan makanan Indonesia dan seafood. Ada juga warung lokal di sekitar desa air terjun.'
FROM extra_destinations d WHERE d.slug = 'jagir-waterfall'
ON CONFLICT (destination_id, language) DO NOTHING;

INSERT INTO extra_destination_translations (destination_id, language, description, stay_note, dining_note)
SELECT d.id, 'id',
  'Teluk tersembunyi di kawasan Meru Betiri dengan air hijau jernih, pantai alami, dan perjalanan eksklusif ke pesisir selatan.',
  'Penginapan lokal di Pesanggaran adalah pilihan terdekat; konfirmasikan ketersediaan sebelum bepergian.',
  'Warung lokal di Pesanggaran menyajikan makanan Indonesia sederhana dekat pintu masuk taman.'
FROM extra_destinations d WHERE d.slug = 'teluk-hijau-extra'
ON CONFLICT (destination_id, language) DO NOTHING;
