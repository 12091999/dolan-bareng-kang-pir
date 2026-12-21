import { ChevronDown } from "lucide-react"
import Link from "next/link"
import type { Metadata } from "next"
import { Header } from "@/components/header"
import { jsonLd, pageSeo } from "@/lib/seo"
import { Footer } from "@/components/footer"
import { Card, CardContent } from "@/components/ui/card"
import { getDictionary, isSupportedLanguage } from "../dictionaries"

const copy = {
  id: {
    title: "Pusat Bantuan",
    intro: "Jawaban untuk membantu Anda merencanakan perjalanan di Banyuwangi.",
    questions: [
      {
        id: "booking",
        question: "Bagaimana cara memesan wisata?",
        answer:
          "Pilih destinasi atau paket, lalu tekan tombol Pesan via WhatsApp. Pesan akan disiapkan untuk tim kami; kirim pesan tersebut untuk melanjutkan pemesanan.",
      },
      {
        id: "pricing",
        question: "Apa saja yang termasuk dalam harga?",
        answer:
          "Isi paket berbeda untuk setiap destinasi. Periksa rincian pada halaman destinasi dan konfirmasikan melalui WhatsApp sebelum membayar.",
      },
      {
        id: "schedule",
        question: "Bagaimana memastikan jadwal dan ketersediaan?",
        answer:
          "Hubungi kami melalui WhatsApp dengan menyebutkan destinasi, tanggal perjalanan, dan jumlah peserta. Tim kami akan membantu mengecek ketersediaan.",
      },
      {
        id: "payments",
        question: "Bagaimana pembayaran dan pembatalan?",
        answer:
          "Metode pembayaran, uang muka, dan ketentuan perubahan atau pembatalan dikonfirmasikan langsung saat pemesanan. Sepakati rincian pesanan sebelum membayar.",
      },
      {
        id: "safety",
        question: "Keamanan perjalanan dan bantuan darurat",
        answer:
          "Periksa kondisi cuaca dan arahan petugas setempat, ikuti instruksi pemandu, serta beri tahu tim tentang kebutuhan kesehatan atau aksesibilitas sebelum berangkat. Untuk keadaan darurat di Banyuwangi, hubungi Call Center 112. Untuk bantuan pemesanan dan perjalanan, hubungi tim Tour Guide melalui WhatsApp.",
      },
      {
        id: "feedback",
        question: "Bagaimana memberi masukan atau melaporkan kendala?",
        answer:
          "Gunakan formulir Masukan untuk Perusahaan. Pesan akan disiapkan di WhatsApp agar dapat ditinjau sebelum dikirim.",
      },
    ],
    emergency: "Hubungi layanan darurat Banyuwangi 112",
    feedback: "Masukan untuk Perusahaan",
    feedbackText: "Punya saran atau mengalami kendala? Ceritakan kepada kami.",
    feedbackLink: "Kirim masukan",
  },
  en: {
    title: "Help Center",
    intro: "Answers to help you plan your trip in Banyuwangi.",
    questions: [
      {
        id: "booking",
        question: "How do I book a tour?",
        answer:
          "Choose a destination or package and select the WhatsApp booking button. A message will be prepared for our team; send it to continue your booking.",
      },
      {
        id: "pricing",
        question: "What is included in the price?",
        answer:
          "Package inclusions vary by destination. Check the details on the destination page and confirm them with us on WhatsApp before paying.",
      },
      {
        id: "schedule",
        question: "How can I check schedules and availability?",
        answer:
          "Contact us on WhatsApp with your destination, travel date, and group size. Our team will help check availability.",
      },
      {
        id: "payments",
        question: "How do payment and cancellations work?",
        answer:
          "Payment methods, deposits, and any change or cancellation terms are confirmed directly during booking. Agree on the order details before making a payment.",
      },
      {
        id: "safety",
        question: "Travel safety and emergency help",
        answer:
          "Check weather and local advisories, follow your guide's instructions, and tell our team about health or accessibility needs before departure. In an emergency in Banyuwangi, call the local emergency line at 112. For booking or trip support, contact the Tour Guide team on WhatsApp.",
      },
      {
        id: "feedback",
        question: "How do I share feedback or report an issue?",
        answer:
          "Use the Company Feedback form. Your message will be prepared in WhatsApp for you to review before sending.",
      },
    ],
    emergency: "Call Banyuwangi emergency services at 112",
    feedback: "Company Feedback",
    feedbackText: "Have a suggestion or run into a problem? Let us know.",
    feedbackLink: "Send feedback",
  },
} as const

const seoCopy = {
  id: { title: copy.id.title, intro: copy.id.intro },
  en: { title: copy.en.title, intro: copy.en.intro },
} as const

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>
}): Promise<Metadata> {
  const { lang } = await params
  const currentLang = isSupportedLanguage(lang) ? lang : "en"
  return pageSeo(currentLang, "/help", seoCopy).metadata
}

export default async function HelpPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params
  const currentLang = isSupportedLanguage(lang) ? lang : "en"
  const dict = await getDictionary(currentLang)
  const text = copy[currentLang === "id" ? "id" : "en"]
  const seo = pageSeo(currentLang, "/help", seoCopy)
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: text.questions.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  }

  return (
    <div className="bg-background min-h-screen">
      {jsonLd([seo.jsonLd, faqJsonLd])}
      <Header dict={dict} lang={currentLang} />
      <main>
        <section className="relative isolate overflow-hidden bg-linear-to-br from-teal-800 via-cyan-700 to-orange-500 py-16 text-white sm:py-20">
          <div className="absolute -top-32 -right-24 h-96 w-96 rounded-full bg-amber-300/25 blur-3xl" />
          <div className="relative mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
            <p className="mb-3 text-sm font-semibold tracking-[0.25em] uppercase">
              Tour Guide Traveller
            </p>
            <h1 className="mb-4 text-4xl font-bold md:text-5xl">{text.title}</h1>
            <p className="mx-auto max-w-2xl text-lg text-white/90">{text.intro}</p>
          </div>
        </section>
        <section
          id="faq"
          className="mx-auto max-w-4xl scroll-mt-24 px-4 py-14 sm:px-6 sm:py-20 lg:py-24"
        >
          <div className="space-y-4">
            {text.questions.map((item) => (
              <Card key={item.id} id={item.id} className="scroll-mt-24">
                <details className="group p-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold [&::-webkit-details-marker]:hidden">
                    {item.question}
                    <ChevronDown className="h-5 w-5 shrink-0 transition-transform group-open:rotate-180" />
                  </summary>
                  <CardContent className="text-muted-foreground px-0 pt-4 pb-0">
                    {item.answer}
                    {item.id === "safety" && (
                      <p className="mt-3">
                        <Link href="tel:112" className="text-primary font-semibold underline">
                          {text.emergency}
                        </Link>
                      </p>
                    )}
                  </CardContent>
                </details>
              </Card>
            ))}
          </div>
          <Card className="mt-10 border-emerald-200/80 bg-linear-to-br from-emerald-100 via-sky-100 to-amber-100 dark:border-emerald-800 dark:from-emerald-950/60 dark:via-slate-900 dark:to-sky-950/60">
            <CardContent className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-xl font-semibold">{text.feedback}</h2>
                <p className="text-muted-foreground mt-1">{text.feedbackText}</p>
              </div>
              <Link
                href={`/${currentLang}/feedback`}
                className="bg-primary text-primary-foreground inline-flex shrink-0 items-center justify-center rounded-full px-5 py-3 font-semibold"
              >
                {text.feedbackLink}
              </Link>
            </CardContent>
          </Card>
        </section>
      </main>
      <Footer dict={dict} lang={currentLang} />
    </div>
  )
}
