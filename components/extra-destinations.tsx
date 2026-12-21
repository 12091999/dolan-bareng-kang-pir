import Image from "next/image"
import Link from "next/link"
import { BedDouble, ExternalLink, MapPin, MessageCircle, Utensils } from "lucide-react"
import { createClient } from "@supabase/supabase-js"
import { Card, CardContent } from "@/components/ui/card"
import type { SupportedLanguage } from "@/app/[lang]/dictionaries"
import { formatPrice, getDayTourLabel } from "@/lib/currency"
import { getWhatsAppUrl } from "@/lib/whatsapp"
import { AvailabilityBooking } from "@/components/availability-booking"
import { AvailabilityPreview } from "@/components/availability-preview"
import { Button } from "@/components/ui/button"
import { resolveTourImage } from "@/lib/cloudinary"

type ExtraTranslationRow = {
  language: string
  description: string
  stay_note: string | null
  dining_note: string | null
}

type ExtraDestRow = {
  slug: string
  name: string
  location: string
  fee_idr: number
  day_rate_idr: number
  image_url: string | null
  official_url: string | null
  stay_name: string | null
  stay_url: string | null
  food_name: string | null
  position: number
  extra_destination_translations: ExtraTranslationRow[]
}

type Destination = {
  slug: string
  name: string
  location: string
  fee: number
  dayRate: number
  image: string
  officialUrl: string
  stayName: string
  stayUrl: string
  foodName: string
  description: string
  stayNote: string
  diningNote: string
}

const copy: Record<
  string,
  {
    eyebrow: string
    title: string
    intro: string
    ticket: string
    stay: string
    dining: string
    notice: string
    verify: string
    whatsapp: string
  }
> = {
  en: {
    eyebrow: "More to explore",
    title: "Nature escapes beyond our featured four",
    intro:
      "Discover more of East Java's coast, rainforest, savanna and waterfalls. The displayed tour rate is for one day; entrance tickets, transport, accommodation and meals are separate.",
    ticket: "Entrance fee per person",
    stay: "Stay nearby",
    dining: "Eat nearby",
    notice: "Rates and availability can change. Confirm directly before travelling.",
    verify: "Check official information",
    whatsapp: "Book or ask via WhatsApp",
  },
  id: {
    eyebrow: "Destinasi lainnya",
    title: "Wisata alam selain empat pilihan unggulan",
    intro:
      "Jelajahi pesisir, hutan, savana, dan air terjun di Jawa Timur. Tarif tur yang ditampilkan berlaku untuk satu hari; tiket masuk, transportasi, penginapan, dan makan terpisah.",
    ticket: "Tiket masuk per orang",
    stay: "Penginapan sekitar",
    dining: "Tempat makan sekitar",
    notice: "Tarif dan ketersediaan dapat berubah. Konfirmasikan langsung sebelum bepergian.",
    verify: "Cek informasi resmi",
    whatsapp: "Pesan / tanya via WhatsApp",
  },
}

const IMAGE_FALLBACK =
  "https://res.cloudinary.com/dakazrysy/image/upload/v1796808470/tours/pulau-merah.webp"

const IMAGES = {
  "pulau-merah":
    "https://res.cloudinary.com/dakazrysy/image/upload/v1796808470/tours/pulau-merah.webp",
  baluran:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/9/96/Savana_Bekol_Taman_Nasional_Baluran.jpg/960px-Savana_Bekol_Taman_Nasional_Baluran.jpg.webp",
  "alas-purwo":
    "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c4/G-land.JPG/960px-G-land.JPG.webp",
  jagir:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9d/Air_Terjun_Jagir.jpg/960px-Air_Terjun_Jagir.jpg.webp",
  "teluk-hijau":
    "https://res.cloudinary.com/dakazrysy/image/upload/v1796808458/tours/teluk-hijau.webp",
} as const

const fallbackDestinations: Destination[] = [
  {
    slug: "pulau-merah",
    name: "Pulau Merah",
    location: "Pesanggaran, Banyuwangi",
    fee: 10000,
    dayRate: 250000,
    image: IMAGES["pulau-merah"],
    officialUrl: "https://sisparnas.kemenpar.go.id/p/68539",
    stayName: "The Wisma Pulau Merah",
    stayUrl: "https://redislandwisma.com/",
    foodName: "Wisma Bar & Restaurant",
    description: "",
    stayNote: "",
    diningNote: "",
  },
  {
    slug: "baluran",
    name: "Baluran National Park",
    location: "Situbondo, East Java",
    fee: 205000,
    dayRate: 300000,
    image: IMAGES.baluran,
    officialUrl: "https://tnbaluran.ksdae.kehutanan.go.id/tiket",
    stayName: "RedDoorz near Baluran National Park / Grand Baluran Villa",
    stayUrl:
      "https://www.traveloka.com/id-id/hotel/indonesia/landmark/polsek-wongsorejo-91607407739105",
    foodName: "RM Valentine, Wongsorejo",
    description: "",
    stayNote: "",
    diningNote: "",
  },
  {
    slug: "alas-purwo",
    name: "Alas Purwo & G-Land",
    location: "Tegaldlimo, Banyuwangi",
    fee: 150000,
    dayRate: 300000,
    image: IMAGES["alas-purwo"],
    officialUrl: "https://tnalaspurwo.org/",
    stayName: "Jawa Jiwa G-Land",
    stayUrl: "https://jawajiwa.com/",
    foodName: "Jawa Jiwa G-Land resort dining",
    description: "",
    stayNote: "",
    diningNote: "",
  },
  {
    slug: "jagir",
    name: "Jagir Waterfall",
    location: "Glagah, Banyuwangi",
    fee: 5000,
    dayRate: 300000,
    image: IMAGES.jagir,
    officialUrl: "https://jadesta.kemenpar.go.id/atraksi/air_terjun_jagir",
    stayName: "Herry's Guesthouse / Lintang Luku Tent Resort",
    stayUrl:
      "https://www.tripadvisor.co.id/HotelsNear-g317103-d15197910-Jagir_Waterfall-Banyuwangi_East_Java_Java.html",
    foodName: "The Osing Bamboo Restaurant",
    description: "",
    stayNote: "",
    diningNote: "",
  },
  {
    slug: "teluk-hijau",
    name: "Teluk Hijau",
    location: "Meru Betiri, Banyuwangi",
    fee: 10000,
    dayRate: 300000,
    image: IMAGES["teluk-hijau"],
    officialUrl: "https://merubetiri.id/",
    stayName: "Penginapan lokal Pesanggaran",
    stayUrl: "https://www.google.com/maps/search/hotel+Pesanggaran+Banyuwangi",
    foodName: "Warung lokal Pesanggaran",
    description: "",
    stayNote: "",
    diningNote: "",
  },
]

async function fetchExtraDestinations(lang: SupportedLanguage): Promise<Destination[]> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  if (!url || !publishableKey) return fallbackDestinations
  try {
    const supabase = createClient(url, publishableKey, {
      auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
    })
    const { data, error } = await supabase
      .from("extra_destinations")
      .select(
        "slug, name, location, fee_idr, day_rate_idr, image_url, official_url, stay_name, stay_url, food_name, position, extra_destination_translations(language, description, stay_note, dining_note)"
      )
      .order("position", { ascending: true })
    if (error || !data?.length) return fallbackDestinations
    return (data as ExtraDestRow[]).map((d) => {
      const tr =
        d.extra_destination_translations.find((t) => t.language === lang) ??
        d.extra_destination_translations.find((t) => t.language === "en")
      return {
        slug: d.slug,
        name: d.name,
        location: d.location,
        fee: d.fee_idr,
        dayRate: d.day_rate_idr,
        image: resolveTourImage(
          d.image_url,
          IMAGES[d.slug as keyof typeof IMAGES] ?? IMAGE_FALLBACK
        ),
        officialUrl: d.official_url ?? "#",
        stayName: d.stay_name ?? "",
        stayUrl: d.stay_url ?? "#",
        foodName: d.food_name ?? "",
        description: tr?.description ?? "",
        stayNote: tr?.stay_note ?? "",
        diningNote: tr?.dining_note ?? "",
      }
    })
  } catch {
    return fallbackDestinations
  }
}

export async function ExtraDestinations({ lang }: { lang: SupportedLanguage }) {
  const text = copy[lang] ?? copy.en
  const destinations = await fetchExtraDestinations(lang)
  const prices = await Promise.all(destinations.map(({ dayRate }) => formatPrice(dayRate, "IDR", lang)))
  const entranceFees = await Promise.all(destinations.map(({ fee }) => formatPrice(fee, "IDR", lang)))

  return (
    <section className="bg-muted/30 py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 max-w-3xl sm:mb-12">
          <p className="text-primary mb-3 text-xs tracking-widest uppercase sm:mb-4 sm:text-sm">
            {text.eyebrow}
          </p>
          <h2 className="mb-4 text-3xl font-bold sm:mb-5 sm:text-4xl md:text-5xl">{text.title}</h2>
          <p className="text-muted-foreground text-base sm:text-lg">{text.intro}</p>
        </div>

        <div className="grid gap-5 md:grid-cols-2 md:gap-7 xl:gap-8">
          {destinations.map((destination, index) => (
            <Card key={destination.slug} className="overflow-hidden border-0 shadow-sm">
              <div className="relative h-52 w-full sm:h-64">
                <Image
                  src={destination.image}
                  alt={destination.name}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 50vw"
                />
              </div>
              <CardContent className="space-y-4 p-4 sm:space-y-5 sm:p-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="text-2xl font-semibold">{destination.name}</h2>
                    <p className="text-muted-foreground mt-1 flex items-center gap-1 text-sm">
                      <MapPin className="h-4 w-4" />
                      {destination.location}
                    </p>
                  </div>
                  <span className="bg-primary/10 text-primary shrink-0 rounded-full px-3 py-1.5 text-right text-sm font-semibold">
                    {prices[index].formatted}
                    <span className="block text-xs font-normal">{getDayTourLabel(lang)}</span>
                    <span className="text-muted-foreground mt-1 block text-xs font-normal">
                      {text.ticket}: {entranceFees[index].formatted}
                    </span>
                  </span>
                </div>
                {destination.description && (
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    {destination.description}
                  </p>
                )}
                <div className="grid gap-4 border-t pt-4 sm:grid-cols-2">
                  <div>
                    <h3 className="mb-1 flex items-center gap-2 text-sm font-semibold">
                      <BedDouble className="text-primary h-4 w-4" />
                      {text.stay}
                    </h3>
                    {destination.stayUrl && destination.stayUrl !== "#" ? (
                      <Link
                        className="text-sm font-medium underline-offset-4 hover:underline"
                        href={destination.stayUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {destination.stayName}
                      </Link>
                    ) : (
                      <p className="text-sm font-medium">{destination.stayName}</p>
                    )}
                    {destination.stayNote && (
                      <p className="text-muted-foreground mt-1 text-xs leading-relaxed">
                        {destination.stayNote}
                      </p>
                    )}
                  </div>
                  <div>
                    <h3 className="mb-1 flex items-center gap-2 text-sm font-semibold">
                      <Utensils className="text-primary h-4 w-4" />
                      {text.dining}
                    </h3>
                    <p className="text-sm font-medium">{destination.foodName}</p>
                    {destination.diningNote && (
                      <p className="text-muted-foreground mt-1 text-xs leading-relaxed">
                        {destination.diningNote}
                      </p>
                    )}
                  </div>
                </div>
                {destination.officialUrl && destination.officialUrl !== "#" && (
                  <Link
                    href={destination.officialUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-primary inline-flex items-center gap-1 text-sm font-medium hover:underline"
                  >
                    {text.verify}
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Link>
                )}
                <AvailabilityPreview tourId={destination.slug} lang={lang} />
                <AvailabilityBooking
                  tourId={destination.slug}
                  tourName={destination.name}
                  lang={lang}
                >
                  <Button variant="outline" className="w-full">
                    {lang === "id" ? "Pilih tanggal & pesan" : "Choose date & book"}
                  </Button>
                </AvailabilityBooking>
                <a
                  href={getWhatsAppUrl(
                    lang === "id"
                      ? `Hallo Kang Pir, saya ingin memesan atau bertanya tentang ${destination.name}. Mohon info jadwal dan ketersediaannya.`
                      : `Hello Tour Guide, I would like to book or ask about ${destination.name}. Please share the schedule and availability.`
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-green-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-green-700"
                >
                  <MessageCircle className="h-4 w-4" />
                  {text.whatsapp}
                </a>
              </CardContent>
            </Card>
          ))}
        </div>
        <p className="text-muted-foreground mt-8 text-xs">{text.notice}</p>
      </div>
    </section>
  )
}
