import Link from "next/link"
import type { Metadata } from "next"
import { getDictionary, isSupportedLanguage } from "../dictionaries"
import { jsonLd, pageSeo } from "@/lib/seo"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { ContactForm } from "@/components/contact-form"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Phone, Mail, MapPin, Clock, MessageCircle } from "lucide-react"
import { getWhatsAppUrl } from "@/lib/whatsapp"

const seoCopy = {
  id: {
    title: "Kontak – Dolan Bareng Kang Pir",
    intro: "Hubungi tim Dolan Bareng Kang Pir melalui WhatsApp atau email untuk pemesanan tur Banyuwangi.",
  },
  en: {
    title: "Contact – Dolan Bareng Kang Pir",
    intro: "Contact the Dolan Bareng Kang Pir team on WhatsApp or email to book your Banyuwangi tour.",
  },
} as const

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>
}): Promise<Metadata> {
  const { lang } = await params
  const currentLang = isSupportedLanguage(lang) ? lang : "en"
  return pageSeo(currentLang, "/contact", seoCopy).metadata
}

export default async function ContactPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params
  const currentLang = isSupportedLanguage(lang) ? lang : "en"
  const dict = await getDictionary(currentLang)
  const seo = pageSeo(currentLang, "/contact", seoCopy)

  return (
    <div className="bg-background min-h-screen">
      {jsonLd(seo.jsonLd)}
      <Header dict={dict} lang={currentLang} />

      {/* Hero Section */}
      <section className="relative isolate overflow-hidden bg-linear-to-br from-teal-800 via-cyan-700 to-orange-500 py-16 text-white sm:py-20">
        <div className="absolute -top-32 -right-24 h-96 w-96 rounded-full bg-amber-300/25 blur-3xl" />
        <div className="absolute -bottom-48 -left-20 h-96 w-96 rounded-full bg-sky-300/20 blur-3xl" />
        <div className="relative z-10 mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <h1 className="mb-4 text-4xl font-bold md:text-5xl">{dict.contact.title}</h1>
          <p className="mx-auto max-w-2xl text-xl text-white/90">{dict.contact.info.description}</p>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-14 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">
            {/* Contact Form */}
            <ContactForm dict={dict} />

            {/* Contact Information */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>{dict.contact.title}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Link
                    href={getWhatsAppUrl(
                      currentLang === "id"
                        ? "Halo Dolan Bareng Kang Pir bertanya tentang wisata Banyuwangi."
                        : "Hi Dolan Bareng Kang Pir, I would like to ask about trips in Banyuwangi."
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="mb-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-green-600 px-5 py-3 font-semibold text-white transition-colors hover:bg-green-700"
                  >
                    <MessageCircle className="h-5 w-5" />
                    {currentLang === "id" ? "Pesan via WhatsApp" : "Message us on WhatsApp"}
                  </Link>
                  <div className="flex items-center gap-3">
                    <div className="bg-primary/10 flex h-10 w-10 items-center justify-center rounded-full">
                      <Phone className="text-primary h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-medium">{dict.contact.phone}</p>
                      <Link
                        href={getWhatsAppUrl(
                          currentLang === "id"
                            ? "Halo Dolan Bareng Kang Pir, saya ingin menghubungi tim Anda."
                            : "Hi Dolan Bareng Kang Pir, I would like to contact your team."
                        )}
                        target="_blank"
                        rel="noreferrer"
                        className="text-muted-foreground hover:text-primary"
                      >
                        +62 877-7591-6086 (WhatsApp)
                      </Link>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="bg-primary/10 flex h-10 w-10 items-center justify-center rounded-full">
                      <Mail className="text-primary h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-medium">{dict.contact.email}</p>
                      <Link
                        href="mailto:DolanBarengKangPir@gmail.com"
                        className="text-muted-foreground hover:text-primary"
                      >
                        DolanBarengKangPir@gmail.com
                      </Link>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="bg-primary/10 flex h-10 w-10 items-center justify-center rounded-full">
                      <MapPin className="text-primary h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-medium">{dict.contact.address}</p>
                      <p className="text-muted-foreground">
                        Bumi Blambangan, Jawa Timur, Indonesia
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>{dict.contact.info.officeHours}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Clock className="text-muted-foreground h-4 w-4" />
                    <span className="text-sm">{dict.contact.info.mondayFriday}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="text-muted-foreground h-4 w-4" />
                    <span className="text-sm">{dict.contact.info.saturday}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="text-muted-foreground h-4 w-4" />
                    <span className="text-sm">{dict.contact.info.sunday}</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      <Footer dict={dict} lang={currentLang} />
    </div>
  )
}
