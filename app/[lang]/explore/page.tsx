import type { Metadata } from "next"
import { getDictionary, isSupportedLanguage } from "../dictionaries"
import { jsonLd, pageSeo } from "@/lib/seo"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { FeaturedDestinations } from "@/components/featured-destinations"
import { ExtraDestinations } from "@/components/extra-destinations"
import { TourPackages } from "@/components/tour-packages"
import { getPackageSchedules } from "@/lib/package-schedules"
import { formatPrice } from "@/lib/currency"

export const dynamic = "force-dynamic"

const seoCopy = {
  id: {
    title: "Jelajahi Destinasi Banyuwangi",
    intro: "Temukan destinasi alam, paket tur, dan pengalaman terbaik di Banyuwangi bersama pemandu lokal Dolan Bareng Kang Pir.",
  },
  en: {
    title: "Explore Banyuwangi Destinations",
    intro: "Discover nature destinations, tour packages, and the best experiences in Banyuwangi with local guides from Dolan Bareng Kang Pir.",
  },
} as const

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>
}): Promise<Metadata> {
  const { lang } = await params
  const currentLang = isSupportedLanguage(lang) ? lang : "en"
  return pageSeo(currentLang, "/explore", seoCopy).metadata
}

export default async function ExplorePage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params
  const currentLang = isSupportedLanguage(lang) ? lang : "en"
  const dict = await getDictionary(currentLang)
  const seo = pageSeo(currentLang, "/explore", seoCopy)
  const schedules = await getPackageSchedules()
  const [packagePrice, entranceFee] = await Promise.all([
    formatPrice(550000, "IDR", currentLang),
    formatPrice(10000, "IDR", currentLang),
  ])

  return (
    <div className="bg-background min-h-screen">
      {jsonLd(seo.jsonLd)}
      <Header dict={dict} lang={currentLang} />
      <main className="pt-16">
        <h1 className="sr-only">{seoCopy[currentLang].title}</h1>
        <FeaturedDestinations lang={currentLang} dict={dict} showBookingActions />
        <ExtraDestinations lang={currentLang} />
        <TourPackages
          lang={currentLang}
          schedules={schedules}
          packagePrice={packagePrice.formatted}
          entranceFee={entranceFee.formatted}
        />
      </main>
      <Footer dict={dict} lang={currentLang} />
    </div>
  )
}
