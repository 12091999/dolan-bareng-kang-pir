import type React from "react"
import type { Metadata } from "next"
import { Analytics } from "@vercel/analytics/next"
import { lang } from "next/root-params"
import { GeistSans } from "geist/font/sans"
import { Poppins } from "next/font/google"
import { supportedLanguages, isSupportedLanguage } from "./dictionaries"
import { homeMetadata, jsonLd, organizationJsonLd, SITE_NAME } from "@/lib/seo"
import "../globals.css"

const poppins = Poppins({
  subsets: ["latin"],
  variable: "--font-poppins",
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
})

export const dynamicParams = false

export async function generateStaticParams() {
  return supportedLanguages.map((lang) => ({ lang }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>
}): Promise<Metadata> {
  const { lang: paramLang } = await params
  const currentLang = isSupportedLanguage(paramLang) ? paramLang : "en"
  return {
    ...homeMetadata(currentLang),
    metadataBase: new URL("https://dolanbarengkangpir.com"),
    title: {
      default: homeMetadata(currentLang).title as string,
      template: `%s | ${SITE_NAME}`,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true },
    },
  }
}

export default async function LangLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const currentLang = await lang()
  const htmlLang = currentLang === "id" ? "id" : "en"

  return (
    <html lang={htmlLang}>
      <body className={`${GeistSans.className} ${poppins.variable} antialiased`}>
        {jsonLd(organizationJsonLd())}
        {children}
        <Analytics />
      </body>
    </html>
  )
}
