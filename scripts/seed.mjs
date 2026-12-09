/**
 * Seed Supabase with initial tour data.
 *
 * Usage:
 *   node scripts/seed.mjs
 *
 * Required env vars (set in .env.local):
 *   NEXT_PUBLIC_SUPABASE_URL
 *   SUPABASE_SERVICE_ROLE_KEY
 *
 * Run SQL schema files first (in this order):
 *   1. tours.sql
 *   2. tour-bookings.sql
 *   3. tour-booking-approval.sql
 *   4. package-schedules.sql
 *   5. local-partners.sql
 *   6. extra-destinations.sql
 *   7. popular-packages.sql  (optional)
 */

import { createClient } from "@supabase/supabase-js"
import { readFileSync, existsSync } from "fs"
import { resolve, dirname } from "path"
import { fileURLToPath } from "url"

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = resolve(__dirname, "..")

// Load .env.local
const envFile = resolve(root, ".env.local")
if (existsSync(envFile)) {
  for (const line of readFileSync(envFile, "utf8").split("\n")) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith("#")) continue
    const eq = trimmed.indexOf("=")
    if (eq === -1) continue
    const key = trimmed.slice(0, eq).trim()
    const val = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, "")
    if (!(key in process.env)) process.env[key] = val
  }
}

const { NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY } = process.env
if (!NEXT_PUBLIC_SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local")
  process.exit(1)
}

const supabase = createClient(NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
})

async function upsert(table, rows, conflictColumn) {
  const { error } = await supabase.from(table).upsert(rows, { onConflict: conflictColumn, ignoreDuplicates: true })
  if (error) throw new Error(`${table}: ${error.message}`)
  console.log(`  ✓ ${table} (${rows.length} rows)`)
}

// ─── HELPERS ────────────────────────────────────────────────────────────────

async function getTourId(slug) {
  const { data, error } = await supabase.from("tours").select("id").eq("slug", slug).single()
  if (error || !data) throw new Error(`Tour not found: ${slug}`)
  return data.id
}

async function getDestId(slug) {
  const { data, error } = await supabase.from("extra_destinations").select("id").eq("slug", slug).single()
  if (error || !data) throw new Error(`Destination not found: ${slug}`)
  return data.id
}

async function getPackageId(slug) {
  const { data, error } = await supabase.from("popular_packages").select("id").eq("slug", slug).single()
  if (error || !data) throw new Error(`Package not found: ${slug}`)
  return data.id
}

// ─── TOURS ──────────────────────────────────────────────────────────────────

async function seedTours() {
  console.log("\n[tours]")

  await upsert("tours", [
    { slug: "ijen",        duration_hours: 10, difficulty: "Moderate",    price_idr: 300000, max_people: 5, rating: 4.8, image_url: "https://res.cloudinary.com/dakazrysy/image/upload/v1796808441/tours/ijen.webp",        position: 1 },
    { slug: "djawatan",    duration_hours:  6, difficulty: "Easy",        price_idr: 250000, max_people: 5, rating: 4.8, image_url: "https://res.cloudinary.com/dakazrysy/image/upload/v1796808443/tours/djawatan.webp",    position: 2 },
    { slug: "bangsring",   duration_hours:  8, difficulty: "Easy",        price_idr: 300000, max_people: 5, rating: 4.7, image_url: "https://res.cloudinary.com/dakazrysy/image/upload/v1796808457/tours/bangsring.webp",   position: 3 },
    { slug: "teluk-hijau", duration_hours: 15, difficulty: "Moderate",    price_idr: 300000, max_people: 5, rating: 4.9, image_url: "https://res.cloudinary.com/dakazrysy/image/upload/v1796808458/tours/teluk-hijau.webp", position: 4 },
    { slug: "tabuhan",     duration_hours:  7, difficulty: "Easy",        price_idr: 300000, max_people: 5, rating: 4.8, image_url: "https://res.cloudinary.com/dakazrysy/image/upload/v1796808469/tours/tabuhan.webp",     position: 5 },
    { slug: "pulau-merah", duration_hours: 10, difficulty: "Easy",        price_idr: 250000, max_people: 5, rating: 4.7, image_url: "https://res.cloudinary.com/dakazrysy/image/upload/v1796808480/tours/pulau-merah.webp", position: 6 },
  ], "slug")

  // Translations
  const translations = []
  for (const [slug, lang, title, description] of [
    ["ijen",        "en", "Ijen Crater",            "Discover the spectacular Ijen Crater in Banyuwangi, famous for its rare blue fire, dramatic volcanic landscape, and stunning turquoise crater lake."],
    ["djawatan",    "en", "Djawatan Forest",         "Explore the magical Djawatan Forest in Benculuk, Banyuwangi, surrounded by enormous old trembesi trees and a peaceful natural atmosphere."],
    ["bangsring",   "en", "Bangsring Beach",         "Enjoy the beautiful coastal scenery of Bangsring Beach, known for clear seawater, snorkeling opportunities, and marine activities."],
    ["teluk-hijau", "en", "Teluk Hijau (Green Bay)", "Discover Teluk Hijau, also known as Green Bay, a beautiful hidden beach within Meru Betiri National Park in Banyuwangi, East Java."],
    ["tabuhan",     "en", "Tabuhan Island",          "Take a boat from the Bangsring coast to Tabuhan Island for a day of clear water, beach time and snorkeling."],
    ["pulau-merah", "en", "Pulau Merah",             "Spend a full day at Pulau Merah, a south-coast beach known for its red offshore hill and sunset views."],
    ["ijen",        "id", "Kawah Ijen",              "Jelajahi Kawah Ijen di Banyuwangi yang terkenal dengan api biru langka, lanskap vulkanik dramatis, dan danau kawah berwarna toska."],
    ["djawatan",    "id", "Hutan Djawatan",          "Jelajahi Hutan Djawatan di Benculuk, Banyuwangi, dengan pepohonan trembesi tua yang besar dan suasana alam yang menenangkan."],
    ["bangsring",   "id", "Pantai Bangsring",        "Nikmati pemandangan pesisir Pantai Bangsring yang indah, air laut jernih, kesempatan snorkeling, dan beragam aktivitas bahari."],
    ["teluk-hijau", "id", "Teluk Hijau",             "Temukan Teluk Hijau, pantai tersembunyi yang indah di Taman Nasional Meru Betiri, Banyuwangi, Jawa Timur."],
    ["tabuhan",     "id", "Pulau Tabuhan",           "Menyeberang dari pesisir Bangsring ke Pulau Tabuhan untuk menikmati pantai, air jernih, dan snorkeling."],
    ["pulau-merah", "id", "Pulau Merah",             "Nikmati wisata sehari penuh di Pantai Pulau Merah, pesisir selatan Banyuwangi yang terkenal dengan bukit merah dan pemandangan senja."],
  ]) {
    translations.push({ tour_id: await getTourId(slug), language: lang, title, description })
  }
  await upsert("tour_translations", translations, "tour_id,language")

  // Itinerary items
  const itinerary = {
    ijen: {
      en: [
        "00:00 — Hotel pickup in Banyuwangi (suggested time; confirm with your guide)",
        "01:30 — Arrive at Paltuding, check tickets and health documents, and prepare safety equipment",
        "02:00 — Enter the trail when the official hiking gate opens",
        "02:00–05:30 — Guided ascent; crater access depends on current safety instructions",
        "05:30–07:00 — Viewpoint and sunrise, subject to weather and access rules",
        "07:00–08:30 — Descend and have the included meal",
        "08:30–10:00 — Return to Banyuwangi (estimated; traffic may change arrival time)",
      ],
      id: [
        "23.30 — Penjemputan di hotel atau homestay",
        "00.30 — Tiba di Paltuding",
        "01.00 — Pembagian perlengkapan untuk mendaki",
        "01.30–02.00 — Persiapan mendaki",
        "02.00–05.30 — Memasuki rute pendakian, menikmati suasana perjalanan, dan berfoto",
        "06.30–07.00 — Turun",
        "07.00–08.00 — Istirahat, makan, dan coffee break",
        "08.30–09.00 — Kembali ke penginapan (hotel atau homestay)",
      ],
    },
    djawatan: {
      en: [
        "08:00 — Pickup in Banyuwangi",
        "09:30 — Arrive at Djawatan and enter the forest",
        "10:00–12:00 — Explore the trembesi trees and photo spots",
        "12:00–13:00 — Included meal",
        "13:00–14:00 — Free time and return preparation",
        "14:00–15:30 — Return to Banyuwangi (estimated)",
      ],
      id: [
        "09.00 — Penjemputan di hotel atau homestay",
        "10.00 — Tiba di Djawatan",
        "10.00–14.00 — Waktu bermain dan berfoto di Djawatan",
        "14.30 — Makan dan coffee break",
        "15.00 — Berangkat menuju penginapan (hotel atau homestay)",
      ],
    },
    bangsring: {
      en: [
        "07:30 — Pickup in Banyuwangi",
        "08:30 — Arrive, check in and prepare for activities",
        "09:00–11:30 — Beach, conservation area and optional snorkeling",
        "11:30–12:30 — Lunch break (meal at own expense)",
        "12:30–14:30 — Continue exploring; boat and water activities depend on availability",
        "14:30–16:00 — Return to Banyuwangi (estimated; site operating hours may change)",
      ],
      id: [
        "09.00 — Penjemputan di hotel atau homestay",
        "10.30 — Tiba di Bangsring",
        "10.30–10.45 — Pembagian alat berenang",
        "11.00–11.30 — Naik perahu menuju rumah apung",
        "12.00 — Tiba di rumah apung, waktu bermain dan berfoto",
        "14.00 — Makan dan coffee break",
        "14.30–15.30 — Waktu bebas untuk melanjutkan kegiatan",
        "16.00–16.30 — Kembali dan bersih-bersih",
        "17.00 — Berangkat menuju penginapan (hotel atau homestay)",
      ],
    },
    "teluk-hijau": {
      en: [
        "05:00 — Pickup in Banyuwangi for the long drive to Rajegwesi (estimated)",
        "10:00 — Arrive at Rajegwesi, arrange park entry and confirm local access",
        "10:30–11:00 — Reach Teluk Hijau by local boat (~20 min, weather permitting) or land trail (~1 hour)",
        "11:00–13:00 — Enjoy the beach, waterfall and free time",
        "13:00–14:00 — Rest and meal break (meal at own expense)",
        "14:00–15:00 — Return to Rajegwesi by the agreed boat or trail",
        "15:00–20:00 — Drive back to Banyuwangi (estimated; road conditions may change timing)",
      ],
      id: [
        "05.00 — Penjemputan di Banyuwangi untuk perjalanan jauh ke Rajegwesi (estimasi)",
        "10.00 — Tiba di Rajegwesi, mengurus izin masuk dan konfirmasi akses lokal",
        "10.30–11.00 — Perjalanan ke Teluk Hijau dengan perahu lokal (~20 menit, tergantung cuaca) atau jalur darat (~1 jam)",
        "11.00–13.00 — Menikmati pantai, air terjun, dan waktu bebas",
        "13.00–14.00 — Istirahat dan makan (biaya sendiri)",
        "14.00–15.00 — Kembali ke Rajegwesi dengan perahu atau jalur yang disepakati",
        "15.00–20.00 — Kembali ke Banyuwangi (estimasi; kondisi jalan dapat mempengaruhi waktu)",
      ],
    },
    tabuhan: {
      en: [
        "07:30 — Pickup in Banyuwangi and drive to Kampe Beach at Bangsring",
        "08:30 — Check in, confirm sea conditions and prepare snorkeling equipment",
        "09:00 — Boat transfer to Tabuhan Island (departure depends on weather and sea conditions)",
        "09:30–12:00 — Beach time and snorkeling with provided equipment",
        "12:00–13:00 — Included meal and rest on the island",
        "13:00 — Return boat to Kampe Beach",
        "14:00–15:00 — Return to Banyuwangi (estimated)",
      ],
      id: [
        "07.30 — Penjemputan di Banyuwangi dan perjalanan ke Pantai Kampe, Bangsring",
        "09.00 — Tiba di Pulau Tabuhan dengan perahu (bergantung pada cuaca dan kondisi laut)",
        "09.30–12.00 — Waktu di pantai dan snorkeling dengan perlengkapan yang disediakan",
        "12.00–13.00 — Makan dan istirahat di Pulau Tabuhan",
        "13.00 — Kembali dengan perahu ke Pantai Kampe",
        "14.00–15.00 — Kembali ke Banyuwangi (perkiraan)",
      ],
    },
    "pulau-merah": {
      en: [
        "07:00 — Pickup in Banyuwangi",
        "07:00–10:00 — Drive to Pulau Merah (estimated; traffic may change travel time)",
        "10:00–12:00 — Beach visit and free time",
        "12:00–13:00 — Included meal",
        "13:00–15:30 — Relax, explore the shoreline and enjoy the view",
        "15:30–18:30 — Return to Banyuwangi (estimated)",
      ],
      id: [
        "09.00 — Penjemputan di hotel atau homestay",
        "10.00–11.30 — Makan dan coffee break di kedai kopi rekomendasi",
        "12.00 — Berangkat menuju Pulau Merah",
        "13.00 — Tiba di Pulau Merah",
        "13.30–16.00 — Waktu bermain di tepi pantai dan menikmati sunset",
        "16.30–17.00 — Bersih-bersih dan berangkat menuju penginapan (hotel atau homestay)",
      ],
    },
  }

  const itineraryRows = []
  for (const [slug, langs] of Object.entries(itinerary)) {
    const tourId = await getTourId(slug)
    for (const [lang, items] of Object.entries(langs)) {
      items.forEach((item, i) => itineraryRows.push({ tour_id: tourId, language: lang, position: i + 1, item }))
    }
  }
  await upsert("tour_itinerary_items", itineraryRows, "tour_id,language,position")

  // Included items
  const included = {
    ijen:        { en: ["Entrance ticket", "Health certificate", "Meal", "Flashlight", "Gas mask", "Hiking pole"],           id: ["Tiket masuk Ijen", "Surat keterangan kesehatan", "Makan", "Senter", "Masker gas", "Tongkat daki"] },
    djawatan:    { en: ["Djawatan entrance ticket", "Meal"],                                                                  id: ["Tiket masuk Djawatan", "Makan"] },
    bangsring:   { en: ["Local guide", "Transportation", "Drinking water", "Travel assistance"],                             id: ["Pemandu lokal profesional", "Transportasi", "Air minum", "Bantuan perjalanan"] },
    "teluk-hijau": { en: ["Local guide", "Transportation", "Drinking water", "Travel assistance"],                           id: ["Pemandu lokal profesional", "Transportasi", "Air minum", "Bantuan perjalanan"] },
    tabuhan:     { en: ["Tabuhan entrance ticket", "Return boat / sampan transfer", "Meal", "Snorkeling equipment"],         id: ["Tiket masuk Pulau Tabuhan", "Perahu/sampan pulang-pergi", "Makan", "Alat selam/snorkeling"] },
    "pulau-merah": { en: ["Pulau Merah entrance ticket", "Meal"],                                                             id: ["Tiket masuk Pulau Merah", "Makan"] },
  }

  const includedRows = []
  for (const [slug, langs] of Object.entries(included)) {
    const tourId = await getTourId(slug)
    for (const [lang, items] of Object.entries(langs)) {
      items.forEach((item, i) => includedRows.push({ tour_id: tourId, language: lang, position: i + 1, item }))
    }
  }
  await upsert("tour_included_items", includedRows, "tour_id,language,position")
}

// ─── TOUR PACKAGES ──────────────────────────────────────────────────────────

async function seedTourPackages() {
  console.log("\n[tour_packages]")

  const djawatanDay = { activities: [
    { time: "09.00", activity: "Penjemputan di hotel atau homestay" },
    { time: "10.00", activity: "Tiba di Djawatan" },
    { time: "10.00–14.00", activity: "Waktu bermain dan berfoto di Djawatan" },
    { time: "14.30", activity: "Makan dan coffee break" },
    { time: "15.00", activity: "Berangkat menuju penginapan (hotel atau homestay)" },
  ]}
  const ijenDay = { activities: [
    { time: "23.30", activity: "Penjemputan di hotel atau homestay" },
    { time: "00.30", activity: "Tiba di Paltuding" },
    { time: "01.00", activity: "Pembagian perlengkapan untuk mendaki" },
    { time: "01.30–02.00", activity: "Persiapan mendaki" },
    { time: "02.00–05.30", activity: "Memasuki rute pendakian, menikmati suasana perjalanan, dan berfoto" },
    { time: "06.30–07.00", activity: "Turun" },
    { time: "07.00–08.00", activity: "Istirahat, makan, dan coffee break" },
    { time: "08.30–09.00", activity: "Kembali ke penginapan (hotel atau homestay)" },
  ]}
  const pulauMerahDay = { activities: [
    { time: "09.00", activity: "Penjemputan di hotel atau homestay" },
    { time: "10.00–11.30", activity: "Makan dan coffee break di kedai kopi rekomendasi" },
    { time: "12.00", activity: "Berangkat menuju Pulau Merah" },
    { time: "13.00", activity: "Tiba di Pulau Merah" },
    { time: "13.30–16.00", activity: "Waktu bermain di tepi pantai dan menikmati sunset" },
    { time: "16.30–17.00", activity: "Bersih-bersih dan berangkat menuju penginapan (hotel atau homestay)" },
  ]}
  const tabuhan2ndDay = { activities: [
    { time: "09.00", activity: "Penjemputan di hotel atau homestay" },
    { time: "10.00", activity: "Tiba di Djawatan" },
    { time: "10.00–14.00", activity: "Waktu bermain dan berfoto di Djawatan" },
    { time: "14.30", activity: "Makan dan coffee break" },
    { time: "15.00", activity: "Berangkat menuju penginapan (hotel atau homestay)" },
  ]}

  await upsert("tour_packages", [
    {
      id: "djawatan-merah-ijen", position: 1, title: "Djawatan → Pulau Merah → Ijen",
      price_idr: null, price_usd: null,
      days: [djawatanDay, pulauMerahDay, ijenDay],
      includes: ["Djawatan: tiket masuk dan makan", "Pulau Merah: tiket masuk dan makan", "Ijen: tiket, surat kesehatan, makan, senter, masker gas, dan tongkat daki"],
    },
    {
      id: "tabuhan-djawatan-ijen", position: 2, title: "Tabuhan → Djawatan → Ijen",
      price_idr: null, price_usd: null,
      days: [tabuhan2ndDay, djawatanDay, ijenDay],
      includes: ["Tabuhan: tiket, perahu/sampan pulang-pergi, makan, dan alat snorkeling", "Djawatan: tiket masuk dan makan", "Ijen: tiket, surat kesehatan, makan, senter, masker gas, dan tongkat daki"],
    },
    {
      id: "djawatan-ijen-merah", position: 3, title: "Djawatan → Ijen → Pulau Merah",
      price_idr: null, price_usd: null,
      days: [djawatanDay, ijenDay, pulauMerahDay],
      includes: ["Djawatan: tiket masuk dan makan", "Ijen: tiket, surat kesehatan, makan, senter, masker gas, dan tongkat daki", "Pulau Merah: tiket masuk dan makan"],
    },
  ], "id")
}

// ─── EXTRA DESTINATIONS ─────────────────────────────────────────────────────

async function seedExtraDestinations() {
  console.log("\n[extra_destinations]")

  await upsert("extra_destinations", [
    { slug: "pulau-merah-extra", name: "Pulau Merah",           location: "Pesanggaran, Banyuwangi",  fee_idr: 10000,  day_rate_idr: 250000, image_url: "https://res.cloudinary.com/dakazrysy/image/upload/v1796808480/tours/pulau-merah.webp",  official_url: "https://sisparnas.kemenpar.go.id/p/68539",        stay_name: "The Wisma Pulau Merah",       stay_url: "https://redislandwisma.com/",             food_name: "Wisma Bar & Restaurant",           position: 1 },
    { slug: "baluran",           name: "Baluran National Park", location: "Situbondo, East Java",     fee_idr: 205000, day_rate_idr: 300000, image_url: "https://res.cloudinary.com/dakazrysy/image/upload/v1796728924/tours/baluran.jpg",       official_url: "https://tnbaluran.ksdae.kehutanan.go.id/tiket",   stay_name: "RedDoorz near Baluran National Park / Grand Baluran Villa", stay_url: "https://www.traveloka.com/id-id/hotel/indonesia/landmark/polsek-wongsorejo-91607407739105", food_name: "RM Valentine, Wongsorejo", position: 2 },
    { slug: "alas-purwo",        name: "Alas Purwo & G-Land",  location: "Tegaldlimo, Banyuwangi",   fee_idr: 150000, day_rate_idr: 300000, image_url: "https://res.cloudinary.com/dakazrysy/image/upload/v1796808443/tours/djawatan.webp",     official_url: "https://tnalaspurwo.org/",                        stay_name: "Jawa Jiwa G-Land",            stay_url: "https://jawajiwa.com/",                   food_name: "Jawa Jiwa G-Land resort dining",   position: 3 },
    { slug: "jagir-waterfall",   name: "Jagir Waterfall",       location: "Glagah, Banyuwangi",      fee_idr:   5000, day_rate_idr: 300000, image_url: "https://res.cloudinary.com/dakazrysy/image/upload/v1796728925/tours/jagir-waterfall.jpg",official_url: "https://jadesta.kemenpar.go.id/atraksi/air_terjun_jagir", stay_name: "Herry's Guesthouse / Lintang Luku Tent Resort", stay_url: "https://www.tripadvisor.co.id/HotelsNear-g317103-d15197910-Jagir_Waterfall-Banyuwangi_East_Java_Java.html", food_name: "The Osing Bamboo Restaurant", position: 4 },
    { slug: "teluk-hijau-extra", name: "Teluk Hijau",           location: "Meru Betiri, Banyuwangi", fee_idr: 10000,  day_rate_idr: 300000, image_url: "https://res.cloudinary.com/dakazrysy/image/upload/v1796808458/tours/teluk-hijau.webp",  official_url: "https://merubetiri.id/",                          stay_name: "Penginapan lokal Pesanggaran", stay_url: "https://www.google.com/maps/search/hotel+Pesanggaran+Banyuwangi", food_name: "Warung lokal Pesanggaran", position: 5 },
  ], "slug")

  const destTranslations = []
  for (const [slug, lang, description, stay_note, dining_note] of [
    ["pulau-merah-extra", "en", "A south-coast beach known for its red offshore hill, surf breaks and beautiful sunsets. A relaxed day out for beach lovers and beginner surfers.", "The Wisma Pulau Merah is a beachside homestay; room listings start around IDR 300,000 per night. Confirm current rates.", "Wisma Bar & Restaurant serves Indonesian and Javanese dishes, with Western, Chinese and Japanese options too."],
    ["baluran",           "en", "Explore Bekol savanna, dry forest, wildlife and Bama Beach in this national park. Baluran is in neighbouring Situbondo, on the route between Banyuwangi and Surabaya.", "RedDoorz near Baluran National Park or Grand Baluran Villa in Wonorejo are practical bases near the park entrance.", "RM Valentine in Wongsorejo is a convenient Indonesian-food stop; Warung Asri is another option near the park entrance."],
    ["alas-purwo",        "en", "A vast lowland rainforest reserve with Sadengan savanna, ancient forest, secluded beaches and the famous G-Land surf break.", "Jawa Jiwa G-Land offers glamping, bungalows and apartments in the Alas Purwo area. Book and confirm access in advance.", "Jawa Jiwa G-Land is the closest resort dining option. Confirm meal arrangements before entering the park."],
    ["jagir-waterfall",   "en", "A refreshing stop near Glagah with three waterfalls, clear pools and forest scenery, close to the Ijen highlands.", "Herry's Guesthouse and Lintang Luku Tent Resort are options around Glagah and Licin, near Jagir and Ijen.", "The Osing Bamboo Restaurant serves Indonesian food and seafood. Small local warungs also operate around the waterfall village."],
    ["teluk-hijau-extra", "en", "A hidden bay inside Meru Betiri National Park, with clear green water, a natural beach and an exclusive trip to the southern coast.", "Local guesthouses in Pesanggaran are the nearest option; confirm availability before travelling.", "Small local warungs in Pesanggaran serve basic Indonesian meals near the park access point."],
    ["pulau-merah-extra", "id", "Pantai di pesisir selatan dengan bukit kecil kemerahan, ombak untuk berselancar, dan pemandangan matahari terbenam.", "The Wisma Pulau Merah adalah homestay dekat pantai; harga kamar yang tercantum mulai sekitar Rp300.000 per malam. Konfirmasikan tarif terbaru.", "Wisma Bar & Restaurant menyajikan hidangan Indonesia dan Jawa, serta menu Barat, Tiongkok, dan Jepang."],
    ["baluran",           "id", "Jelajahi Savana Bekol, hutan kering, satwa liar, dan Pantai Bama. Baluran berada di Situbondo, dekat jalur Banyuwangi.", "RedDoorz near Baluran National Park atau Grand Baluran Villa di Wonorejo dekat dengan pintu masuk taman nasional.", "RM Valentine di Wongsorejo cocok untuk singgah makan; Warung Asri juga dekat pintu masuk taman nasional."],
    ["alas-purwo",        "id", "Kawasan hutan hujan dengan Savana Sadengan, hutan alami, pantai terpencil, dan ombak selancar G-Land.", "Jawa Jiwa G-Land menyediakan glamping, bungalow, dan apartemen di kawasan Alas Purwo. Pesan dan konfirmasikan akses lebih awal.", "Jawa Jiwa G-Land adalah pilihan makan terdekat di area resort. Konfirmasikan pengaturan makan sebelum masuk taman."],
    ["jagir-waterfall",   "id", "Wisata alam dekat Glagah dengan tiga air terjun, kolam jernih, dan suasana hutan di kaki kawasan Ijen.", "Herry's Guesthouse dan Lintang Luku Tent Resort berada di sekitar Glagah dan Licin, dekat Jagir dan Ijen.", "The Osing Bamboo Restaurant menyajikan makanan Indonesia dan seafood. Ada juga warung lokal di sekitar desa air terjun."],
    ["teluk-hijau-extra", "id", "Teluk tersembunyi di kawasan Meru Betiri dengan air hijau jernih, pantai alami, dan perjalanan eksklusif ke pesisir selatan.", "Penginapan lokal di Pesanggaran adalah pilihan terdekat; konfirmasikan ketersediaan sebelum bepergian.", "Warung lokal di Pesanggaran menyajikan makanan Indonesia sederhana dekat pintu masuk taman."],
  ]) {
    destTranslations.push({ destination_id: await getDestId(slug), language: lang, description, stay_note, dining_note })
  }
  await upsert("extra_destination_translations", destTranslations, "destination_id,language")
}

// ─── POPULAR PACKAGES (optional) ────────────────────────────────────────────

async function seedPopularPackages() {
  console.log("\n[popular_packages]")

  await upsert("popular_packages", [
    { slug: "ngalor", image_url: null, price_idr: 1500000, rating: 4.9, reviews: 234, position: 1 },
    { slug: "ngulon", image_url: null, price_idr: 1500000, rating: 4.8, reviews: 189, position: 2 },
    { slug: "ngidul", image_url: null, price_idr: 1500000, rating: 5.0, reviews: 156, position: 3 },
  ], "slug")

  const pkgTranslations = []
  for (const [slug, lang, title, duration, group_size, highlights] of [
    ["ngalor", "en", "Ngalor Package", "4 Days", "1–5 People", ["Grand Watu Dodol", "Ayam Pedas", "Wongsorejo"]],
    ["ngulon", "en", "Ngulon Package", "5 Days", "1–5 People", ["Ijen skylight", "Bobocabin"]],
    ["ngidul", "en", "Ngidul Package", "6 Days", "1–5 People", ["Warung Mbok Sul (WSL)", "Kohay Coffee", "Ngorongoro", "Amboseli"]],
    ["ngalor", "id", "Paket Ngalor",   "4 Hari", "1–5 Orang",  ["Grand Watu Dodol", "Ayam Pedas", "Wongsorejo"]],
    ["ngulon", "id", "Paket Ngulon",   "5 Hari", "1–5 Orang",  ["Ijen skylight", "Bobocabin"]],
    ["ngidul", "id", "Paket Ngidul",   "6 Hari", "1–5 Orang",  ["Warung Mbok Sul (WSL)", "Kohay Coffee", "Ngorongoro", "Amboseli"]],
  ]) {
    pkgTranslations.push({ package_id: await getPackageId(slug), language: lang, title, duration, group_size, highlights })
  }
  await upsert("popular_package_translations", pkgTranslations, "package_id,language")
}

// ─── MAIN ────────────────────────────────────────────────────────────────────

const args = process.argv.slice(2)
const runAll = args.length === 0
const run = (name) => runAll || args.includes(name)

try {
  if (run("tours"))            await seedTours()
  if (run("tour-packages"))    await seedTourPackages()
  if (run("extra"))            await seedExtraDestinations()
  if (run("popular-packages")) await seedPopularPackages()
  console.log("\nDone.")
} catch (err) {
  console.error("\nError:", err.message)
  process.exit(1)
}
