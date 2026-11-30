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
  "en-au": { title: "Tour Guide Local Partners", intro: "Explore dining, accommodation and motorbike hire options for your trip around Banyuwangi.", recommended: "Local recommendations", dining: "Places to Eat", stays: "Places to Stay", mobility: "Motorbike Hire", contact: "Need help finding an available motorbike hire? Get in touch with the Tour Guide team.", contactCta: "Contact Tour Guide", note: "Listings are local recommendations. Availability and services may change; please confirm directly." },
  de: { title: "Lokale Partner von", intro: "Entdecken Sie Restaurants, Unterkünfte und Motorradverleihe für Ihre Reise durch Banyuwangi.", recommended: "Lokale Empfehlungen", dining: "Restaurants", stays: "Unterkünfte", mobility: "Motorradverleih", contact: "Sie suchen einen verfügbaren Motorradverleih? Kontaktieren Sie das Tour-Guide-Team.", contactCta: "Tour Guide kontaktieren", note: "Die Einträge sind lokale Empfehlungen. Verfügbarkeit und Leistungen können sich ändern; bitte direkt bestätigen." },
  zh: { title: "本地合作推荐", intro: "查看巴纽旺宜旅行中的餐饮、住宿和摩托车租赁选择。", recommended: "本地推荐", dining: "餐饮", stays: "住宿", mobility: "摩托车租赁", contact: "需要协助寻找可租用的摩托车？请联系 Tour Guide 团队。", contactCta: "联系 Tour Guide", note: "本页所列为本地推荐，服务和空位可能变化，请直接确认。" },
  ja: { title: "の現地パートナー", intro: "バニュワンギ旅行に便利な飲食店、宿泊施設、バイクレンタルをご紹介します。", recommended: "現地のおすすめ", dining: "飲食店", stays: "宿泊施設", mobility: "バイクレンタル", contact: "利用可能なレンタルバイクをお探しですか？Tour Guideまでお問い合わせください。", contactCta: "Tour Guideに問い合わせる", note: "掲載先は現地のおすすめです。営業状況や空き状況は変わるため、直接ご確認ください。" },
  ko: { title: "현지 파트너", intro: "반유왕이 여행에 필요한 식당, 숙박 시설 및 오토바이 대여 정보를 확인하세요.", recommended: "현지 추천", dining: "식당", stays: "숙박", mobility: "오토바이 대여", contact: "이용 가능한 오토바이 대여를 찾고 계신가요? Tour Guide 팀에 문의하세요.", contactCta: "Tour Guide 문의", note: "이 목록은 현지 추천 정보입니다. 영업 및 이용 가능 여부는 직접 확인해 주세요." },
  fr: { title: "Partenaires locaux de Tour Guide", intro: "Découvrez des restaurants, hébergements et options de location de motos pour votre séjour à Banyuwangi.", recommended: "Recommandations locales", dining: "Où manger", stays: "Où séjourner", mobility: "Location de motos", contact: "Besoin d’aide pour trouver une moto disponible ? Contactez l’équipe Tour Guide.", contactCta: "Contacter Tour Guide", note: "Ces adresses sont des recommandations locales. Vérifiez directement les services et disponibilités." },
  nl: { title: "Lokale partners van Tour Guide", intro: "Bekijk restaurants, accommodaties en motorverhuur voor je reis door Banyuwangi.", recommended: "Lokale aanbevelingen", dining: "Eten", stays: "Overnachten", mobility: "Motorverhuur", contact: "Hulp nodig bij het vinden van beschikbare motorverhuur? Neem contact op met Tour Guide.", contactCta: "Contact met Tour Guide", note: "Dit zijn lokale aanbevelingen. Controleer diensten en beschikbaarheid rechtstreeks." },
  ru: { title: "Местные партнёры Tour Guide", intro: "Рестораны, жильё и аренда мотоциклов для поездки по Баньюванги.", recommended: "Местные рекомендации", dining: "Где поесть", stays: "Где остановиться", mobility: "Аренда мотоциклов", contact: "Нужна помощь с поиском свободного мотоцикла? Свяжитесь с командой Tour Guide.", contactCta: "Связаться с Tour Guide", note: "В списке представлены местные рекомендации. Уточняйте услуги и наличие напрямую." },
  ka: { title: "-ის ადგილობრივი პარტნიორები", intro: "აღმოაჩინეთ კვების ობიექტები, საცხოვრებლები და მოტოციკლების გაქირავება ბანიუვანგიში.", recommended: "ადგილობრივი რეკომენდაციები", dining: "კვება", stays: "განთავსება", mobility: "მოტოციკლის გაქირავება", contact: "გჭირდებათ დახმარება ხელმისაწვდომი მოტოციკლის პოვნაში? დაუკავშირდით Tour Guide-ის გუნდს.", contactCta: "Tour Guide-თან დაკავშირება", note: "ჩამონათვალი ადგილობრივი რეკომენდაციებია. მომსახურება და ხელმისაწვდომობა პირდაპირ გადაამოწმეთ." },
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
                        {partner.website_url && /^https?:\/\//i.test(partner.website_url) ? <a className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline" href={partner.website_url} target="_blank" rel="noreferrer">{currentLang === "id" ? "Lihat informasi" : "View details"}<ArrowUpRight className="h-4 w-4" /></a> : null}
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
            <a href={getWhatsAppUrl(currentLang === "id" ? "Hallo Kang Pir, saya ingin bergabung sebagai mitra. Nama usaha dan layanan kami: " : "Hi Tour Guide, we would like to become a partner. Our business and services: ")} target="_blank" rel="noreferrer" className="mt-5 inline-flex shrink-0 rounded-full bg-green-600 px-5 py-3 font-medium text-white hover:bg-green-700 md:mt-0">{currentLang === "id" ? "Daftar via WhatsApp" : "Contact us on WhatsApp"}</a>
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
            <a href={getWhatsAppUrl(currentLang === "id" ? "Hallo Kang Pir, saya mencari rental motor roda dua di Banyuwangi." : "Hi Tour Guide, I am looking for a motorbike rental in Banyuwangi.")} target="_blank" rel="noreferrer" className="mt-5 inline-flex shrink-0 rounded-full bg-green-600 px-5 py-3 font-medium text-white hover:bg-green-700 md:mt-0">{currentLang === "id" ? "Pesan via WhatsApp" : "Message us on WhatsApp"}</a>
          </div>
          </FadeInOnScroll>
        </section>
      </main>
      <Footer dict={dict} lang={currentLang} />
    </div>
  )
}
