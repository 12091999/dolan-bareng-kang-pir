import Image from "next/image"
import { createClient } from "@supabase/supabase-js"
import { getDictionary, isSupportedLanguage, type SupportedLanguage } from "../../dictionaries"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { Clock, MapPin, Users, Star, CheckCircle } from "lucide-react"
import { formatPrice, getOnePersonLabel } from "@/lib/currency"
import { resolveTourImage } from "@/lib/cloudinary"
import { AvailabilityBooking } from "@/components/availability-booking"
import type { Metadata } from "next"
import { notFound } from "next/navigation"
import {
  breadcrumbJsonLd,
  jsonLd,
  LOCALES,
  OG_IMAGE,
  pageMetadata,
  SITE_URL,
} from "@/lib/seo"

// Slug → numeric ID fallback mapping for the existing booking system
const slugToBookingId: Record<string, string> = {
  ijen: "1",
  djawatan: "2",
  bangsring: "3",
  "teluk-hijau": "4",
  tabuhan: "5",
  "pulau-merah": "6",
}

type TourRow = {
  id: string
  slug: string
  duration_hours: number
  difficulty: string
  price_idr: number
  max_people: number
  rating: number
  image_url: string | null
}

type TranslationRow = {
  language: string
  title: string
  description: string
}

type ItineraryRow = { language: string; position: number; item: string }
type IncludedRow = { language: string; position: number; item: string }

type TourDetail = TourRow & {
  tour_translations: TranslationRow[]
  tour_itinerary_items: ItineraryRow[]
  tour_included_items: IncludedRow[]
}

function getSupabaseClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  if (!url || !publishableKey) return null
  return createClient(url, publishableKey, {
    auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
  })
}

async function fetchTour(slug: string): Promise<TourDetail | null> {
  const supabase = getSupabaseClient()
  if (!supabase) return null

  const { data, error } = await supabase
    .from("tours")
    .select(
      `
      id, slug, duration_hours, difficulty, price_idr, max_people, rating, image_url,
      tour_translations(language, title, description),
      tour_itinerary_items(language, position, item),
      tour_included_items(language, position, item)
    `
    )
    .eq("slug", slug)
    .single<TourDetail>()

  if (error || !data) return null
  return data
}

function formatDuration(hours: number, locale: SupportedLanguage): string {
  if (locale === "id") return `${hours} jam`
  return `${hours} ${hours === 1 ? "hour" : "hours"}`
}

// Fallback data for when Supabase is not configured
const fallbackTours: Record<
  string,
  { en: { title: string; description: string }; id: { title: string; description: string } }
> = {
  ijen: {
    en: {
      title: "Ijen Crater",
      description:
        "Discover the spectacular Ijen Crater in Banyuwangi, famous for its rare blue fire, dramatic volcanic landscape, and stunning turquoise crater lake.",
    },
    id: {
      title: "Kawah Ijen",
      description:
        "Jelajahi Kawah Ijen di Banyuwangi yang terkenal dengan api biru langka, lanskap vulkanik dramatis, dan danau kawah berwarna toska.",
    },
  },
  djawatan: {
    en: {
      title: "Djawatan Forest",
      description:
        "Explore the magical Djawatan Forest in Benculuk, Banyuwangi, surrounded by enormous old trembesi trees and a peaceful natural atmosphere.",
    },
    id: {
      title: "Hutan Djawatan",
      description:
        "Jelajahi Hutan Djawatan di Benculuk, Banyuwangi, dengan pepohonan trembesi tua yang besar dan suasana alam yang menenangkan.",
    },
  },
  bangsring: {
    en: {
      title: "Bangsring Beach",
      description:
        "Enjoy the beautiful coastal scenery of Bangsring Beach, known for clear seawater, snorkeling opportunities, and marine activities.",
    },
    id: {
      title: "Pantai Bangsring",
      description:
        "Nikmati pemandangan pesisir Pantai Bangsring yang indah, air laut jernih, kesempatan snorkeling, dan beragam aktivitas bahari.",
    },
  },
  "teluk-hijau": {
    en: {
      title: "Teluk Hijau (Green Bay)",
      description:
        "Discover Teluk Hijau, also known as Green Bay, a beautiful hidden beach within Meru Betiri National Park in Banyuwangi, East Java.",
    },
    id: {
      title: "Teluk Hijau",
      description:
        "Temukan Teluk Hijau, pantai tersembunyi yang indah di Taman Nasional Meru Betiri, Banyuwangi, Jawa Timur.",
    },
  },
  tabuhan: {
    en: {
      title: "Tabuhan Island",
      description:
        "Take a boat from the Bangsring coast to Tabuhan Island for a day of clear water, beach time and snorkeling.",
    },
    id: {
      title: "Pulau Tabuhan",
      description:
        "Menyeberang dari pesisir Bangsring ke Pulau Tabuhan untuk menikmati pantai, air jernih, dan snorkeling.",
    },
  },
  "pulau-merah": {
    en: {
      title: "Pulau Merah",
      description:
        "Spend a full day at Pulau Merah, a south-coast beach known for its red offshore hill and sunset views.",
    },
    id: {
      title: "Pulau Merah",
      description:
        "Nikmati wisata sehari penuh di Pantai Pulau Merah, pesisir selatan Banyuwangi yang terkenal dengan bukit merah dan pemandangan senja.",
    },
  },
}

const fallbackMeta: Record<
  string,
  {
    duration_hours: number
    difficulty: string
    price_idr: number
    max_people: number
    rating: number
    image_url: string
  }
> = {
  ijen: {
    duration_hours: 10,
    difficulty: "Moderate",
    price_idr: 300000,
    max_people: 5,
    rating: 4.8,
    image_url: "https://res.cloudinary.com/dakazrysy/image/upload/v1796728916/tours/ijen.jpg",
  },
  djawatan: {
    duration_hours: 6,
    difficulty: "Easy",
    price_idr: 250000,
    max_people: 5,
    rating: 4.8,
    image_url: "https://res.cloudinary.com/dakazrysy/image/upload/v1796728918/tours/djawatan.jpg",
  },
  bangsring: {
    duration_hours: 8,
    difficulty: "Easy",
    price_idr: 300000,
    max_people: 5,
    rating: 4.7,
    image_url: "https://res.cloudinary.com/dakazrysy/image/upload/v1796728919/tours/bangsring.jpg",
  },
  "teluk-hijau": {
    duration_hours: 15,
    difficulty: "Moderate",
    price_idr: 300000,
    max_people: 5,
    rating: 4.9,
    image_url:
      "https://res.cloudinary.com/dakazrysy/image/upload/v1796728920/tours/teluk-hijau.jpg",
  },
  tabuhan: {
    duration_hours: 7,
    difficulty: "Easy",
    price_idr: 300000,
    max_people: 5,
    rating: 4.8,
    image_url: "https://res.cloudinary.com/dakazrysy/image/upload/v1796728922/tours/tabuhan.jpg",
  },
  "pulau-merah": {
    duration_hours: 10,
    difficulty: "Easy",
    price_idr: 250000,
    max_people: 5,
    rating: 4.7,
    image_url:
      "https://res.cloudinary.com/dakazrysy/image/upload/v1796728922/tours/pulau-merah.jpg",
  },
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; id: string }>
}): Promise<Metadata> {
  const { lang, id: slug } = await params
  const currentLang: SupportedLanguage = isSupportedLanguage(lang) ? lang : "en"
  const tour = await fetchTour(slug)
  const fb = fallbackTours[slug]
  if (!tour && !fb) notFound()
  const title = tour
    ? ((
        tour.tour_translations.find((t) => t.language === currentLang) ??
        tour.tour_translations.find((t) => t.language === "en")
      )?.title ?? slug)
    : (fb?.[currentLang]?.title ?? slug)
  const description = tour
    ? ((
        tour.tour_translations.find((t) => t.language === currentLang) ??
        tour.tour_translations.find((t) => t.language === "en")
      )?.description ?? "")
    : (fb?.[currentLang]?.description ?? "")

  const imageUrl = resolveTourImage(tour?.image_url ?? fallbackMeta[slug]?.image_url ?? OG_IMAGE)
  const meta = pageMetadata({
    lang: currentLang,
    path: `/explore/${slug}`,
    title,
    description,
  })

  return {
    ...meta,
    openGraph: {
      ...meta.openGraph,
      type: "article",
      locale: LOCALES[currentLang],
      images: [{ url: imageUrl, width: 1200, height: 630, alt: title }],
    },
    twitter: { ...meta.twitter, images: [imageUrl] },
  }
}

export default async function TourDetailPage({
  params,
}: {
  params: Promise<{ lang: string; id: string }>
}) {
  const { lang, id: slug } = await params
  const currentLang: SupportedLanguage = isSupportedLanguage(lang) ? lang : "en"
  const dict = await getDictionary(currentLang)
  const labels = dict.site.detail

  const tour = await fetchTour(slug)
  const fb = fallbackTours[slug]
  const fbMeta = fallbackMeta[slug]

  if (!tour && !fb) notFound()

  // Resolve bilingual text (Supabase or fallback)
  const translation = tour
    ? (tour.tour_translations.find((t) => t.language === currentLang) ??
      tour.tour_translations.find((t) => t.language === "en"))
    : null
  const title = translation?.title ?? fb?.[currentLang]?.title ?? slug
  const description = translation?.description ?? fb?.[currentLang]?.description ?? ""

  const itinerary = tour
    ? tour.tour_itinerary_items
        .filter((i) => i.language === currentLang)
        .sort((a, b) => a.position - b.position)
        .map((i) => i.item)
    : []

  const included = tour
    ? tour.tour_included_items
        .filter((i) => i.language === currentLang)
        .sort((a, b) => a.position - b.position)
        .map((i) => i.item)
    : []

  const durationHours = tour?.duration_hours ?? fbMeta?.duration_hours ?? 8
  const priceIdr = tour?.price_idr ?? fbMeta?.price_idr ?? 300000
  const maxPeople = tour?.max_people ?? fbMeta?.max_people ?? 5
  const rating = tour?.rating ?? fbMeta?.rating ?? 4.8
  const imageUrl = resolveTourImage(tour?.image_url ?? fbMeta?.image_url)

  const localizedPrice = await formatPrice(priceIdr, "IDR", currentLang)
  const duration = formatDuration(durationHours, currentLang)

  // Booking ID for the existing AvailabilityBooking component
  const bookingTourId = slugToBookingId[slug] ?? slug

  const tourJsonLd = {
    "@context": "https://schema.org",
    "@type": "TouristTrip",
    name: title,
    description,
    image: imageUrl,
    url: `${SITE_URL}/${currentLang}/explore/${slug}`,
    inLanguage: currentLang,
    touristType: {
      "@type": "Audience",
      audienceType: currentLang === "id" ? "Wisatawan" : "Travelers",
    },
    provider: {
      "@type": "TravelAgency",
      name: "Dolan Bareng Kang Pir",
      url: SITE_URL,
    },
    offers: {
      "@type": "Offer",
      price: priceIdr,
      priceCurrency: "IDR",
      availability: "https://schema.org/InStock",
      url: `${SITE_URL}/${currentLang}/explore/${slug}`,
    },
    duration: `PT${durationHours}H`,
  }

  return (
    <div className="bg-background min-h-screen">
      {jsonLd([tourJsonLd, breadcrumbJsonLd(currentLang, `/explore/${slug}`, title)])}
      <Header dict={dict} lang={currentLang} />

      {/* Hero */}
      <section className="relative h-[clamp(18rem,58svh,26.25rem)]">
        <Image src={imageUrl} alt={title} fill className="object-cover" priority sizes="100vw" />
        <div className="absolute inset-0 bg-black/50" />
        <div className="relative z-10 container mx-auto flex h-full flex-col justify-end px-4 pb-7 text-white sm:px-6 sm:pb-10">
          <p className="mb-3 text-sm tracking-widest uppercase">Banyuwangi, Indonesia</p>
          <h1 className="mb-4 text-3xl leading-tight font-bold sm:mb-5 sm:text-5xl lg:text-6xl">
            {title}
          </h1>
          <div className="flex flex-wrap items-center gap-6">
            <span className="flex items-center gap-2">
              <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
              {rating}
            </span>
            <span className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              {duration}
            </span>
            <span className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              {labels.maxPeople.replace("{count}", String(maxPeople))}
            </span>
          </div>
        </div>
      </section>

      {/* Details */}
      <main className="container mx-auto px-4 py-10 sm:px-6 sm:py-14 lg:py-16">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3 lg:gap-10">
          {/* Main Content */}
          <div className="space-y-10 lg:col-span-2">
            <section>
              <h2 className="mb-5 text-3xl font-bold">{labels.about}</h2>
              <p className="text-muted-foreground text-lg leading-relaxed">{description}</p>
            </section>

            {itinerary.length > 0 && (
              <section>
                <h2 className="mb-6 text-3xl font-bold">{labels.itinerary}</h2>
                <div className="space-y-5">
                  {itinerary.map((item, index) => (
                    <div key={index} className="flex items-start gap-4">
                      <div className="bg-primary text-primary-foreground flex h-8 w-8 shrink-0 items-center justify-center rounded-full">
                        {index + 1}
                      </div>
                      <p className="text-muted-foreground pt-1">{item}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {included.length > 0 && (
              <section>
                <h2 className="mb-6 text-3xl font-bold">{labels.included}</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  {included.map((item, index) => (
                    <div key={index} className="flex items-center gap-3">
                      <CheckCircle className="h-5 w-5 shrink-0 text-green-500" />
                      <span className="text-muted-foreground">{item}</span>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Booking Sidebar */}
          <aside>
            <div className="space-y-6 rounded-xl border p-4 sm:p-6 lg:sticky lg:top-8">
              <div>
                <p className="text-muted-foreground text-sm">{labels.startingPrice}</p>
                <p className="text-primary text-3xl font-bold">{localizedPrice.formatted}</p>
                <p className="text-muted-foreground text-sm">{getOnePersonLabel(currentLang)}</p>
              </div>

              <div className="space-y-4 border-t pt-5">
                <div className="flex justify-between">
                  <span className="text-muted-foreground flex items-center gap-2">
                    <Clock className="h-4 w-4" />
                    {labels.duration}
                  </span>
                  <span>{duration}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground flex items-center gap-2">
                    <Users className="h-4 w-4" />
                    {labels.maxPeopleLabel}
                  </span>
                  <span>{maxPeople}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground flex items-center gap-2">
                    <Star className="h-4 w-4" />
                    {labels.rating}
                  </span>
                  <span>{rating}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground flex items-center gap-2">
                    <MapPin className="h-4 w-4" />
                    {labels.location}
                  </span>
                  <span>Banyuwangi</span>
                </div>
              </div>

              <AvailabilityBooking tourId={bookingTourId} tourName={title} lang={currentLang}>
                <Button className="w-full" size="lg">
                  {currentLang === "id" ? "Pesan Tur" : "Book Tour"}
                </Button>
              </AvailabilityBooking>

              <Button asChild variant="outline" className="w-full">
                <Link href={`/${currentLang}/explore`}>{labels.back}</Link>
              </Button>
            </div>
          </aside>
        </div>
      </main>

      <Footer dict={dict} lang={currentLang} />
    </div>
  )
}
