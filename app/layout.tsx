import type React from "react"
import type { Metadata } from "next"
import { Analytics } from "@vercel/analytics/next"
import { Suspense } from "react"
import { GeistSans } from "geist/font/sans"
import { Poppins } from "next/font/google"
import { ScrollEffects } from "@/components/scroll-effects"
import "./globals.css"

const poppins = Poppins({
  subsets: ["latin"],
  variable: "--font-poppins",
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
})

export const metadata: Metadata = {
  metadataBase: new URL("https://dolanbarengkangpir.com"),
  title: {
    default: "Tour Guide Banyuwangi – Dolan Bareng Kang Pir",
    template: "%s | Tour Guide Banyuwangi",
  },
  description:
    "Plan your Banyuwangi trip with local destination guides, tour ideas, and direct WhatsApp support from Dolan Bareng Kang Pir. Explore Ijen Crater, Djawatan Forest, Bangsring Beach and more.",
  keywords: ["tour guide banyuwangi", "wisata banyuwangi", "ijen crater", "kawah ijen", "djawatan", "bangsring", "dolan bareng kang pir"],
  authors: [{ name: "Dolan Bareng Kang Pir" }],
  creator: "Dolan Bareng Kang Pir",
  openGraph: {
    type: "website",
    locale: "en_US",
    alternateLocale: ["id_ID"],
    siteName: "Dolan Bareng Kang Pir",
    title: "Tour Guide Banyuwangi – Dolan Bareng Kang Pir",
    description:
      "Plan your Banyuwangi trip with local destination guides, tour ideas, and direct WhatsApp support. Explore Ijen Crater, Djawatan Forest, Bangsring Beach and more.",
    images: [{ url: "https://res.cloudinary.com/dakazrysy/image/upload/v1796728916/tours/ijen.jpg", width: 1200, height: 630, alt: "Ijen Crater – Tour Guide Banyuwangi" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Tour Guide Banyuwangi – Dolan Bareng Kang Pir",
    description:
      "Plan your Banyuwangi trip with local destination guides and direct WhatsApp support.",
    images: ["https://res.cloudinary.com/dakazrysy/image/upload/v1796728916/tours/ijen.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className={`${GeistSans.className} ${poppins.variable} antialiased`}>
        <Suspense fallback={null}>{children}</Suspense>
        <ScrollEffects />
        <Analytics />
      </body>
    </html>
  )
}
