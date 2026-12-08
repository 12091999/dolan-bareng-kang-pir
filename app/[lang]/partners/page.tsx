import Link from "next/link"
import { ArrowUpRight, BedDouble, Bike, Utensils } from "lucide-react"
import { getDictionary, isSupportedLanguage } from "../dictionaries"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { getWhatsAppUrl } from "@/lib/whatsapp"
import { getPartners } from "@/lib/partners"
import { FadeInOnScroll, ParallaxHero } from "@/components/scroll-effects"

const copy: Record<string, { title: string; intro: string; recommended: string; dining: string; stays: string; mobility: string; contact: string; contactCta: string; note: string }> = {
  id: { title: "Mitra Lokal", intro: "Temukan tempat makan dan penginapan pilihan mitra lokal kami di Banyuwangi.", recommended: "Mitra Lokal", dining: "Tempat Makan", stays: "Penginapan", mobility: "Rental Motor Roda Dua", contact: "Butuh bantuan mencari rental motor yang tersedia? Hubungi tim Dolan Bareng Kang Pir.", contactCta: "Hubungi Admin", note: "" },
  en: { title: "Tour Guide Local Partners", intro: "Find places to eat and stay from our local partners in Banyuwangi.", recommended: "Local partners", dining: "Places to Eat", stays: "Places to Stay", mobility: "Motorbike Rental", contact: "Need help finding an available motorbike rental? Get in touch with the Tour Guide team.", contactCta: "Contact Tour Guide", note: "" },
}

export default async function PartnersPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params
  const currentLang = isSupportedLanguage(lang) ? lang : "en"
  const dict = await getDictionary(currentLang)
  const text = copy[currentLang] ?? copy.en
  const partners = await getPartners()
  const groups = [
    { category: "dining", title: text.dining, icon: Utensils },
    { category: "stay", title: text.stays, icon: BedDouble },
  ] as const
  return (
    <div className="min-h-screen bg-background">
      <Header dict={dict} lang={currentLang} />
      <main className="pt-16">
        <section className="relative isolate overflow-hidden bg-gradient-to-br from-teal-800 via-cyan-700 to-orange-500 py-16 text-white">
          <ParallaxHero />
          <div className="absolute -right-24 -top-32 h-96 w-96 rounded-full bg-amber-300/25 blur-3xl" />
          <div className="absolute -bottom-48 -left-20 h-96 w-96 rounded-full bg-sky-300/20 blur-3xl" />
          <div className="relative z-10 mx-auto max-w-5xl px-6 text-center">
            <p className="mb-3 text-sm uppercase tracking-widest text-amber-200">{text.recommended}</p>
            <h1 className="mb-4 text-4xl font-bold md:text-5xl">{text.title}</h1>
            <p className="mx-auto max-w-3xl text-lg text-white/90">{text.intro}</p>
          </div>
        </section>
        <section className="mx-auto max-w-7xl space-y-14 px-6 py-16 lg:px-8">
          {groups.map(({ category, title, icon: Icon }) => {
            const listings = partners.filter((partner) => partner.category === category)
            if (!listings.length) return null
            return <FadeInOnScroll key={category}>
              <section aria-labelledby={`partner-${category}`}>
                <h2 id={`partner-${category}`} className="mb-6 flex items-center gap-3 text-2xl font-semibold"><Icon className="h-6 w-6 text-primary" />{title}</h2>
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {listings.map((partner, index) => <FadeInOnScroll key={partner.id} delay={index * 90}>
                    <article className="h-full overflow-hidden rounded-2xl border bg-card shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg">
                      {partner.image_url && /^https?:\/\//i.test(partner.image_url) ? <div role="img" aria-label={partner.name} className="h-48 bg-cover bg-center" style={{ backgroundImage: `url("${partner.image_url.replaceAll('"', "%22")}")` }} /> : <div className="flex h-32 items-center justify-center bg-gradient-to-br from-teal-100 via-sky-100 to-amber-100 text-sm font-medium text-teal-900">{title}</div>}
                      <div className="space-y-3 p-5">
                        <h3 className="text-lg font-semibold">{partner.name}</h3>
                        {partner.location ? <p className="text-sm font-medium text-primary">{partner.location}</p> : null}
                        {partner.description ? <p className="text-sm text-muted-foreground">{partner.description}</p> : null}
                        {partner.website_url && /^https?:\/\//i.test(partner.website_url) ? <Link className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline" href={partner.website_url} target="_blank" rel="noreferrer">{currentLang === "id" ? "Lihat informasi" : "View details"}<ArrowUpRight className="h-4 w-4" /></Link> : null}
                      </div>
                    </article>
                  </FadeInOnScroll>)}
                </div>
              </section>
            </FadeInOnScroll>
          })}
          <FadeInOnScroll className="scroll-mt-24" delay={80}>
          <div id="join" className="rounded-2xl border border-primary/20 bg-primary/5 p-6 md:flex md:items-center md:justify-between md:gap-8">
            <div>
              <h2 className="text-2xl font-semibold">{currentLang === "id" ? "Ingin menjadi mitra?" : "Want to become a partner?"}</h2>
              <p className="mt-2 max-w-2xl text-muted-foreground">{currentLang === "id" ? "Kami terbuka untuk bekerja sama dengan tempat makan, penginapan, dan penyedia rental motor di Banyuwangi." : "We welcome dining, accommodation, and motorbike rental businesses in Banyuwangi."}</p>
            </div>
            <Link href={getWhatsAppUrl(currentLang === "id" ? "Hallo Kang Pir, saya ingin bergabung sebagai mitra. Nama usaha dan layanan kami: " : "Hi Tour Guide, we would like to become a partner. Our business and services: ")} target="_blank" rel="noreferrer" className="mt-5 inline-flex shrink-0 rounded-full bg-green-600 px-5 py-3 font-medium text-white hover:bg-green-700 md:mt-0">{currentLang === "id" ? "Daftar via WhatsApp" : "Contact us on WhatsApp"}</Link>
          </div>
          </FadeInOnScroll>
          <FadeInOnScroll>
          <div className="rounded-2xl border bg-muted/30 p-6 md:flex md:items-center md:justify-between md:gap-8">
            <div className="flex items-start gap-4">
              <Bike className="mt-1 h-6 w-6 shrink-0 text-primary" />
              <div>
                <h2 className="text-2xl font-semibold">{text.mobility}</h2>
                <p className="mt-2 max-w-2xl text-muted-foreground">{text.contact}</p>
              </div>
            </div>
            <Link href={getWhatsAppUrl(currentLang === "id" ? "Hallo Kang Pir, saya mencari rental motor roda dua di Banyuwangi." : "Hi Tour Guide, I am looking for a motorbike rental in Banyuwangi.")} target="_blank" rel="noreferrer" className="mt-5 inline-flex shrink-0 rounded-full bg-green-600 px-5 py-3 font-medium text-white hover:bg-green-700 md:mt-0">{currentLang === "id" ? "Pesan via WhatsApp" : "Message us on WhatsApp"}</Link>
          </div>
          </FadeInOnScroll>
        </section>
      </main>
      <Footer dict={dict} lang={currentLang} />
    </div>
  )
}
