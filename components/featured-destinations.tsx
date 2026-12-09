import Image from "next/image"
import { createClient } from "@supabase/supabase-js"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { MapPin, ArrowRight } from "lucide-react"
import Link from "next/link"
import { formatPrice, getOnePersonLabel } from "@/lib/currency"
import type { SupportedLanguage } from "@/app/[lang]/dictionaries"
import { resolveTourImage } from "@/lib/cloudinary"
import { AvailabilityBooking } from "@/components/availability-booking"
import { AvailabilityPreview } from "@/components/availability-preview"
import { BookingNotices } from "@/components/booking-notices"
import { Reveal } from "@/components/scroll-effects"

interface FeaturedDestinationsProps {
  lang: string
  dict: any
  showBookingActions?: boolean
}

type TourRow = {
  slug: string
  price_idr: number
  image_url: string | null
  position: number
  tour_translations: { language: string; title: string; description: string }[]
}

const fallbackDestinations = [
  {
    slug: "ijen",
    image_url: "https://res.cloudinary.com/dakazrysy/image/upload/v1796808441/tours/ijen.webp",
    price_idr: 300000,
    position: 1,
    en: {
      title: "Ijen Crater",
      description: "Discover the spectacular blue fire and breathtaking turquoise crater lake.",
    },
    id: {
      title: "Kawah Ijen",
      description: "Temukan api biru yang langka dan danau kawah berwarna toska yang memukau.",
    },
  },
  {
    slug: "djawatan",
    image_url: "https://res.cloudinary.com/dakazrysy/image/upload/v1796808443/tours/djawatan.webp",
    price_idr: 250000,
    position: 2,
    en: {
      title: "Djawatan Forest",
      description: "Explore a magical forest surrounded by giant and ancient trembesi trees.",
    },
    id: {
      title: "Hutan Djawatan",
      description: "Jelajahi hutan ajaib yang dikelilingi pohon trembesi raksasa.",
    },
  },
  {
    slug: "bangsring",
    image_url: "https://res.cloudinary.com/dakazrysy/image/upload/v1796808457/tours/bangsring.webp",
    price_idr: 300000,
    position: 3,
    en: {
      title: "Bangsring Beach",
      description: "Enjoy pristine beaches, crystal-clear waters, and exciting marine activities.",
    },
    id: {
      title: "Pantai Bangsring",
      description: "Nikmati pantai yang asri, air jernih, dan beragam aktivitas bahari.",
    },
  },
  {
    slug: "teluk-hijau",
    image_url:
      "https://res.cloudinary.com/dakazrysy/image/upload/v1796808458/tours/teluk-hijau.webp",
    price_idr: 300000,
    position: 4,
    en: {
      title: "Teluk Hijau",
      description: "Discover a hidden paradise in Meru Betiri National Park.",
    },
    id: {
      title: "Teluk Hijau",
      description: "Temukan surga tersembunyi di Taman Nasional Meru Betiri.",
    },
  },
  {
    slug: "tabuhan",
    image_url: "https://res.cloudinary.com/dakazrysy/image/upload/v1796808469/tours/tabuhan.webp",
    price_idr: 300000,
    position: 5,
    en: {
      title: "Tabuhan Island",
      description: "Reach this clear-water island by boat from Bangsring and enjoy snorkeling.",
    },
    id: {
      title: "Pulau Tabuhan",
      description:
        "Kunjungi pulau berair jernih dengan perahu dari Bangsring, lalu nikmati snorkeling.",
    },
  },
  {
    slug: "pulau-merah",
    image_url:
      "https://res.cloudinary.com/dakazrysy/image/upload/v1796808470/tours/pulau-merah.webp",
    price_idr: 250000,
    position: 6,
    en: {
      title: "Pulau Merah",
      description:
        "Spend a day at the south-coast beach known for its red offshore hill and sunset views.",
    },
    id: {
      title: "Pulau Merah",
      description:
        "Nikmati sehari di pantai selatan yang terkenal dengan bukit merah dan pemandangan senja.",
    },
  },
]

async function fetchFeaturedTours(): Promise<TourRow[]> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  if (!url || !publishableKey) return []
  try {
    const supabase = createClient(url, publishableKey, {
      auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
    })
    const { data, error } = await supabase
      .from("tours")
      .select(
        "slug, price_idr, image_url, position, tour_translations(language, title, description)"
      )
      .order("position", { ascending: true })
    if (error || !data?.length) return []
    return data as TourRow[]
  } catch {
    return []
  }
}

const locationLabel: Record<string, string> = {
  ijen: "Banyuwangi, Indonesia",
  djawatan: "Benculuk, Banyuwangi, Indonesia",
  bangsring: "Banyuwangi, Indonesia",
  "teluk-hijau": "Meru Betiri, Banyuwangi, Indonesia",
  tabuhan: "Bangsring, Banyuwangi, Indonesia",
  "pulau-merah": "Pesanggaran, Banyuwangi, Indonesia",
}

export async function FeaturedDestinations({
  lang,
  dict,
  showBookingActions = false,
}: FeaturedDestinationsProps) {
  const currentLang: SupportedLanguage = ["id", "en"].includes(lang)
    ? (lang as SupportedLanguage)
    : "en"

  const supabaseTours = await fetchFeaturedTours()
  const destinations = supabaseTours.length
    ? supabaseTours.map((t) => {
        const tr =
          t.tour_translations.find((x) => x.language === currentLang) ??
          t.tour_translations.find((x) => x.language === "en")
        return {
          slug: t.slug,
          title: tr?.title ?? t.slug,
          description: tr?.description ?? "",
          image: resolveTourImage(t.image_url),
          price_idr: t.price_idr,
        }
      })
    : fallbackDestinations.map((f) => ({
        slug: f.slug,
        title: f[currentLang]?.title ?? f.en.title,
        description: f[currentLang]?.description ?? f.en.description,
        image: resolveTourImage(f.image_url),
        price_idr: f.price_idr,
      }))

  const dayTourPrice = showBookingActions
    ? (await formatPrice(300000, "IDR", currentLang)).formatted
    : null

  return (
    <section id="destinations" className="bg-background py-14 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mb-10 max-w-3xl sm:mb-16">
          <p className="text-primary mb-3 text-xs tracking-widest uppercase sm:mb-4 sm:text-sm">
            {dict.site.destinations.kicker}
          </p>
          <h2 className="mb-4 text-3xl font-light tracking-tight sm:mb-6 sm:text-4xl md:text-6xl">
            {dict.site.destinations.title}
          </h2>
          <p className="text-muted-foreground text-base leading-relaxed sm:text-lg">
            {dict.site.destinations.description}
          </p>
        </Reveal>

        {showBookingActions ? <BookingNotices lang={currentLang} /> : null}

        <div className="grid grid-cols-1 gap-5 sm:gap-6 md:grid-cols-2 xl:grid-cols-3 xl:gap-8">
          {destinations.map((destination, index) => (
            <Reveal
              key={destination.slug}
              delay={Math.min(index, 5) * 0.09}
              className="flex flex-col gap-3"
            >
              <Link
                href={`/${currentLang}/explore/${destination.slug}`}
                aria-label={`${dict.site.destinations.explore}: ${destination.title}`}
                className="group focus-visible:ring-primary block flex-1 rounded-xl focus-visible:ring-2 focus-visible:ring-offset-4 focus-visible:outline-none"
              >
                <Card className="h-full overflow-hidden border-0 transition-all duration-500 group-hover:-translate-y-1 group-hover:shadow-2xl">
                  <div className="relative h-56 overflow-hidden sm:h-72 xl:h-80">
                    <Image
                      src={destination.image}
                      alt={destination.title}
                      fill
                      className="object-cover transition-transform duration-700 group-hover:scale-110"
                      sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
                    />
                    <div className="absolute inset-0 bg-linear-to-t from-black/50 to-transparent" />
                    <div className="absolute top-4 left-4 flex items-center gap-2 rounded-full bg-white/95 px-3 py-2">
                      <MapPin className="text-primary h-4 w-4" />
                      <span className="text-xs font-medium text-black">
                        {locationLabel[destination.slug] ?? "Banyuwangi, Indonesia"}
                      </span>
                    </div>
                  </div>
                  <div className="space-y-4 p-4 sm:space-y-5 sm:p-6">
                    <div>
                      <h3 className="mb-2 text-xl font-semibold sm:mb-3 sm:text-2xl">
                        {destination.title}
                      </h3>
                      <p className="text-muted-foreground text-sm leading-relaxed sm:text-base">
                        {destination.description}
                      </p>
                    </div>
                    <div className="border-border flex flex-wrap items-center justify-between gap-3 border-t pt-4">
                      {dayTourPrice ? (
                        <span className="text-primary text-sm font-semibold">
                          {dict.tours?.from ?? "From"} {dayTourPrice}{" "}
                          {getOnePersonLabel(currentLang)}
                        </span>
                      ) : null}
                      <span className="text-foreground group-hover:text-primary inline-flex items-center text-sm font-medium">
                        {dict.site.destinations.explore}
                        <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </span>
                    </div>
                  </div>
                </Card>
              </Link>
              {showBookingActions ? (
                <div className="space-y-2">
                  <AvailabilityPreview tourId={destination.slug} lang={currentLang} />
                  <AvailabilityBooking
                    tourId={destination.slug}
                    tourName={destination.title}
                    lang={currentLang}
                  >
                    <Button variant="outline" className="w-full">
                      {currentLang === "id" ? "Pilih tanggal & pesan" : "Choose date & book"}
                    </Button>
                  </AvailabilityBooking>
                </div>
              ) : null}
            </Reveal>
          ))}
        </div>

        <div className="mt-10 text-center sm:mt-16">
          <Button asChild variant="outline" size="lg" className="rounded-full border-2 px-8">
            <Link href={`/${currentLang}/explore`}>{dict.site.destinations.viewAll}</Link>
          </Button>
        </div>
      </div>
    </section>
  )
}
