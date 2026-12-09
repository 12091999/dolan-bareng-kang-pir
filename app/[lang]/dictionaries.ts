import "server-only"

import english from "./dictionaries/en.json"

export const supportedLanguages = ["id", "en"] as const

export type SupportedLanguage = (typeof supportedLanguages)[number]

export function isSupportedLanguage(locale: string): locale is SupportedLanguage {
  return (supportedLanguages as readonly string[]).includes(locale)
}

// Indonesian navigation labels
const idNavTranslations = {
  nav: { home: "Beranda", tours: "Destinasi Lain", about: "Tentang", contact: "Kontak" },
}

// Indonesian page-level copy (site.*)
const idPageContent = {
  site: {
    home: {
      kicker: "Temukan keindahan Jawa Timur",
      title: "Jelajahi Banyuwangi",
      description:
        "Nikmati lanskap yang memukau, pantai tropis, hutan yang indah, dan petualangan berkesan di Banyuwangi, Indonesia.",
      explore: "Jelajahi Destinasi",
      aboutKicker: "Tentang Banyuwangi",
      aboutTitle: "Rasakan Keindahan Banyuwangi",
      aboutDescription:
        "Dari api biru Kawah Ijen hingga Hutan Djawatan yang tenang dan perairan jernih Pantai Bangsring, Banyuwangi menawarkan pengalaman luar biasa bagi setiap wisatawan.",
    },
    destinations: {
      kicker: "Jelajahi Indonesia",
      title: "Destinasi Pilihan",
      description: "Temukan destinasi indah dan pengalaman berkesan di Banyuwangi, Jawa Timur.",
      explore: "Jelajahi",
      viewAll: "Lihat Semua Destinasi",
      ijen: "Temukan api biru yang langka dan danau kawah berwarna toska yang memukau.",
      djawatan: "Jelajahi hutan ajaib yang dikelilingi pohon trembesi raksasa.",
      bangsring: "Nikmati pantai yang asri, air jernih, dan beragam aktivitas bahari.",
      teluk: "Temukan surga tersembunyi di Taman Nasional Meru Betiri.",
      tabuhan:
        "Kunjungi pulau berair jernih dengan perahu dari Bangsring, lalu nikmati pantai dan snorkeling.",
      merah:
        "Nikmati sehari di pantai selatan yang terkenal dengan bukit merah di lepas pantai dan pemandangan matahari terbenam.",
    },
    detail: {
      about: "Tentang Destinasi Ini",
      itinerary: "Rencana Perjalanan",
      included: "Termasuk",
      maxPeople: "Maksimal {count} orang",
      maxPeopleLabel: "Maksimal Orang",
      startingPrice: "Harga mulai",
      perPerson: "Per orang",
      duration: "Durasi",
      rating: "Penilaian",
      location: "Lokasi",
      contact: "Hubungi Kami",
      back: "Kembali ke Destinasi",
      notFound: "Destinasi Tidak Ditemukan",
      notFoundDescription: "Destinasi yang Anda cari tidak tersedia.",
      backHome: "Kembali ke Beranda",
    },
    footer: {
      description:
        "Jelajahi api biru, hutan vintage, petualangan laut, terumbu karang, dan sunset pantai selatan Banyuwangi bersama pemandu lokal.",
      destinations: "Destinasi",
      company: "Perusahaan",
      support: "Bantuan",
      about: "Tentang Kami",
      careers: "Karier",
      press: "Pers",
      blog: "Blog",
      partners: "Mitra",
      help: "Pusat Bantuan",
      contact: "Hubungi Kami",
      privacy: "Kebijakan Privasi",
      terms: "Syarat Layanan",
      cancellation: "Kebijakan Pembatalan",
      copyright: "Hak cipta dilindungi.",
    },
  },
}

// Indonesian about/staff copy
const idAboutContent = {
  site: {
    about: {
      stats: ["Wisatawan Puas", "Tur", "Tahun Pengalaman", "Pemandu Ahli"],
      team: [
        [
          "CEO & Founder",
          "Mendirikan Dolan Bareng Kang Pir untuk mengenalkan Banyuwangi kepada wisatawan mancanegara.",
        ],
        ["Pengembangan", "Membangun dan mengelola website Dolan Bareng Kang Pir."],
        ["Mentor", "Membimbing dan mendukung tim proyek."],
      ],
      whyTitle: "Mengapa Memilih Kami?",
      features: [
        ["Kualitas", "Layanan berkualitas tinggi"],
        ["Pengalaman", "Pengalaman lebih dari 8 tahun"],
        ["Bahasa", "Pemandu multibahasa"],
        ["Kepedulian", "Layanan yang personal"],
      ],
    },
  },
  about: {
    title: "Tentang Dolan Bareng Kang Pir",
    subtitle: "Pemandu wisata Anda di Banyuwangi",
    description:
      "Dolan Bareng Kang Pir dibuat untuk wisatawan mancanegara dan lokal yang ingin berlibur di Banyuwangi, dengan pilihan destinasi alam, pengalaman view ciamik, dan tempat nongkrong lokal yang trendi.",
    mission: "Misi Kami",
    missionText: "Mengenalkan Banyuwangi beserta destinasinya kepada wisatawan dari seluruh dunia.",
    vision: "Visi Kami",
    visionText:
      "Menjadikan Dolan Bareng Kang Pir sebagai situs wisata tepercaya yang dikenal hingga mancanegara.",
    values: "Keamanan dan Pendampingan Ramah",
    valuesText:
      "Sejak tiba di Banyuwangi hingga perjalanan selesai, teman-teman lokal kami yang ramah siap mendampingi dan membantu menjaga keamanan wisatawan.",
  },
  staff: {
    title: "Tim Ahli Kami",
    subtitle: "Kenali tim di balik Dolan Bareng Kang Pir",
  },
}

// English about/staff copy
const enAboutContent = {
  site: {
    about: {
      stats: ["Happy Travelers", "Tours", "Years Experience", "Expert Guides"],
      team: [
        ["CEO & Founder", "Founded Tour Guide to introduce Banyuwangi to international travelers."],
        ["Development", "Builds and maintains the Tour Guide website."],
        ["Mentor", "Guides and supports the project team."],
      ],
      whyTitle: "Why Choose Us?",
      features: [
        ["Quality", "High quality service"],
        ["Experience", "More than 8 years of experience"],
        ["Languages", "Multilingual guides"],
        ["Care", "Personal approach"],
      ],
    },
  },
  about: {
    title: "About Tour Guide",
    subtitle: "Your travel guide to Banyuwangi",
    description:
      "Tour Guide was created for international travelers planning a holiday in Banyuwangi, with curated nature destinations, outdoor experiences, and contemporary local hangouts.",
    mission: "Our Mission",
    missionText: "To introduce Banyuwangi and its destinations to travelers around the world.",
    vision: "Our Vision",
    visionText: "To make Tour Guide a trusted travel website known internationally.",
    values: "Safety and Friendly Support",
    valuesText:
      "From arrival in Banyuwangi until the end of each trip, our friendly local companions help guests travel safely.",
  },
  staff: {
    title: "Our Expert Team",
    subtitle: "Meet the people behind Tour Guide",
  },
}

// Default site content (English baseline for site.*)
const defaultSite = {
  site: {
    home: {
      kicker: "Discover the beauty of East Java",
      title: "Explore Banyuwangi",
      description:
        "Discover breathtaking landscapes, tropical beaches, beautiful forests, and unforgettable adventures in Banyuwangi, Indonesia.",
      explore: "Explore Destinations",
      aboutKicker: "About Banyuwangi",
      aboutTitle: "Experience the Wonders of Banyuwangi",
      aboutDescription:
        "From Ijen Crater's spectacular blue fire to the peaceful Djawatan Forest and the clear waters of Bangsring Beach, Banyuwangi offers extraordinary experiences for every traveler.",
    },
    destinations: {
      kicker: "Explore Indonesia",
      title: "Featured Destinations",
      description:
        "Discover beautiful destinations and unforgettable experiences in Banyuwangi, East Java.",
      explore: "Explore",
      viewAll: "View All Destinations",
      ijen: "Discover the rare blue fire and breathtaking turquoise crater lake.",
      djawatan: "Explore a magical forest surrounded by giant trembesi trees.",
      bangsring: "Enjoy pristine beaches, crystal-clear waters, and marine activities.",
      teluk: "Discover a hidden paradise in Meru Betiri National Park.",
      tabuhan:
        "Reach this clear-water island by boat from Bangsring and enjoy snorkeling and beach time.",
      merah:
        "Spend a day on the south coast at a beach known for its red offshore hill and sunset views.",
    },
    detail: {
      about: "About This Destination",
      itinerary: "Tour Itinerary",
      included: "What's Included",
      maxPeople: "Max {count} people",
      maxPeopleLabel: "Max People",
      startingPrice: "Starting price",
      perPerson: "Per person",
      duration: "Duration",
      rating: "Rating",
      location: "Location",
      contact: "Contact Us",
      back: "Back to Destinations",
      notFound: "Destination Not Found",
      notFoundDescription: "The destination you are looking for is unavailable.",
      backHome: "Back to Home",
    },
    footer: {
      destinations: "Destinations",
      company: "Company",
      support: "Support",
      about: "About Us",
      careers: "Careers",
      press: "Press",
      blog: "Blog",
      partners: "Partners",
      help: "Help Center",
      contact: "Contact Us",
      privacy: "Privacy Policy",
      terms: "Terms of Service",
      cancellation: "Cancellation Policy",
      copyright: "All rights reserved.",
    },
    about: {
      stats: ["Happy Travelers", "Tours", "Years Experience", "Expert Guides"],
      team: [
        ["Founder & CEO", "15 years of experience in the tourism industry"],
        ["Operations Manager", "Cultural tours specialist"],
        ["Mountain Tours Expert", "Mountaineering instructor and guide"],
      ],
      whyTitle: "Why Choose Us?",
      features: [
        ["Quality", "High quality service"],
        ["Experience", "More than 8 years of experience"],
        ["Languages", "Multilingual guides"],
        ["Care", "Personal approach"],
      ],
    },
  },
}

function merge(base: Record<string, any>, override: Record<string, unknown>) {
  const result: Record<string, any> = { ...base }
  for (const [key, value] of Object.entries(override)) {
    if (value && typeof value === "object" && !Array.isArray(value)) {
      result[key] = merge(
        (base[key] ?? {}) as Record<string, any>,
        value as Record<string, unknown>
      )
    } else {
      result[key] = value
    }
  }
  return result
}

export async function getDictionary(locale: SupportedLanguage) {
  const base = merge(english as Record<string, any>, defaultSite)

  if (locale === "id") {
    const withId = merge(merge(merge(base, idNavTranslations), idPageContent), idAboutContent)
    return merge(withId, {
      nav: { tours: "Destinasi Lain" },
      footer: {
        brandName: "Dolan Bareng Kang Pir",
        description:
          "Dolan Bareng Kang Pir membantu wisatawan menjelajahi alam, budaya, dan pengalaman lokal Banyuwangi.",
      },
    })
  }

  // English
  const withEn = merge(base, enAboutContent)
  return merge(withEn, {
    nav: { tours: "Other Destinations" },
    footer: {
      brandName: "Dolan Bareng Kang Pir",
      description:
        "Dolan Bareng Kang Pir helps international visitors discover Banyuwangi's nature, culture and local experiences.",
    },
  })
}
