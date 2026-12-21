import type { Metadata } from "next"
import { getDictionary, isSupportedLanguage } from "../dictionaries"
import { jsonLd, pageSeo } from "@/lib/seo"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Target, Eye, Heart } from "lucide-react"

const team = [
  { name: "Risky Firmansyah Ramadhan" },
  { name: "Fajar Kurniawan" },
  { name: "Widi Diky Kurniawan" },
]

const thirdMemberRole: Record<string, [string, string]> = {
  id: ["IT Support", "Bertugas mengelola database website Dolan Bareng Kang Pir."],
  en: ["IT Support", "Responsible for managing the Dolan Bareng Kang Pir website database."],
}

const seoCopy = {
  id: {
    title: "Tentang Dolan Bareng Kang Pir",
    intro: "Pemandu wisata Anda di Banyuwangi — pengalaman alam, budaya, dan petualangan bersama pemandu lokal.",
  },
  en: {
    title: "About Dolan Bareng Kang Pir",
    intro: "Your travel guide to Banyuwangi — nature, culture, and adventures with local guides.",
  },
} as const

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>
}): Promise<Metadata> {
  const { lang } = await params
  const currentLang = isSupportedLanguage(lang) ? lang : "en"
  return pageSeo(currentLang, "/about", seoCopy).metadata
}

export default async function AboutPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params
  const currentLang = isSupportedLanguage(lang) ? lang : "en"
  const dict = await getDictionary(currentLang)
  const seo = pageSeo(currentLang, "/about", seoCopy)

  return (
    <div className="bg-background min-h-screen">
      {jsonLd(seo.jsonLd)}
      <Header dict={dict} lang={currentLang} />

      {/* Hero Section */}
      <section className="relative isolate overflow-hidden bg-linear-to-br from-teal-800 via-cyan-700 to-orange-500 py-16 text-white sm:py-20">
        <div className="absolute -top-32 -right-24 h-96 w-96 rounded-full bg-amber-300/25 blur-3xl" />
        <div className="absolute -bottom-48 -left-20 h-96 w-96 rounded-full bg-sky-300/20 blur-3xl" />
        <div className="relative z-10 mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <h1 className="mb-4 text-4xl font-bold md:text-5xl">{dict.about.title}</h1>
          <p className="mb-8 text-xl text-white/85">{dict.about.subtitle}</p>
          <div className="mx-auto max-w-3xl">
            <p className="text-lg leading-relaxed text-white/95">{dict.about.description}</p>
          </div>
        </div>
      </section>

      {/* Mission, Vision, Values */}
      <section className="bg-muted/30 py-14 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            <Card className="text-center">
              <CardHeader>
                <div className="bg-primary/10 mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full">
                  <Target className="text-primary h-6 w-6" />
                </div>
                <CardTitle>{dict.about.mission}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">{dict.about.missionText}</p>
              </CardContent>
            </Card>

            <Card className="text-center">
              <CardHeader>
                <div className="bg-primary/10 mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full">
                  <Eye className="text-primary h-6 w-6" />
                </div>
                <CardTitle>{dict.about.vision}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">{dict.about.visionText}</p>
              </CardContent>
            </Card>

            <Card className="text-center">
              <CardHeader>
                <div className="bg-primary/10 mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full">
                  <Heart className="text-primary h-6 w-6" />
                </div>
                <CardTitle>{dict.about.values}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">{dict.about.valuesText}</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-14 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 text-center">
            <h2 className="mb-4 text-3xl font-bold">{dict.staff.title}</h2>
            <p className="text-muted-foreground text-xl">{dict.staff.subtitle}</p>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {team.map((member, index) => (
              <Card key={index} className="text-center">
                <CardHeader>
                  <Avatar className="mx-auto mb-4 h-24 w-24">
                    <AvatarFallback>
                      {member.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")}
                    </AvatarFallback>
                  </Avatar>
                  <CardTitle>{member.name}</CardTitle>
                  <p className="text-muted-foreground text-sm">
                    {index === 2 ? thirdMemberRole[currentLang][0] : dict.site.about.team[index][0]}
                  </p>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">
                    {index === 2 ? thirdMemberRole[currentLang][1] : dict.site.about.team[index][1]}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <Footer dict={dict} lang={currentLang} />
    </div>
  )
}
