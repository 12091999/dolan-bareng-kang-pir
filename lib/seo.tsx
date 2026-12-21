import type { Metadata } from "next"
import type { SupportedLanguage } from "@/app/[lang]/dictionaries"

export const SITE_URL = "https://dolanbarengkangpir.com"
export const SITE_NAME = "Dolan Bareng Kang Pir"

export const LOCALES: Record<SupportedLanguage, string> = {
  id: "id_ID",
  en: "en_US",
}

export const OG_IMAGE =
  "https://res.cloudinary.com/dakazrysy/image/upload/v1796728916/tours/ijen.jpg"

type PageMetaInput = {
  lang: SupportedLanguage
  path: string
  title: string
  description: string
}

const descriptions: Record<SupportedLanguage, string> = {
  id: "Rencanakan perjalanan ke Banyuwangi bersama Dolan Bareng Kang Pir. Jelajahi Kawah Ijen, Hutan Djawatan, Pantai Bangsring, dan destinasi lainnya dengan pemandu lokal.",
  en: "Plan your Banyuwangi trip with local destination guides, tour ideas, and direct WhatsApp support from Dolan Bareng Kang Pir. Explore Ijen Crater, Djawatan Forest, Bangsring Beach and more.",
}

export function pageMetadata({ lang, path, title, description }: PageMetaInput): Metadata {
  const canonical = `${SITE_URL}/${lang}${path}`
  return {
    title,
    description,
    alternates: {
      canonical,
      languages: {
        id: `${SITE_URL}/id${path}`,
        en: `${SITE_URL}/en${path}`,
      },
    },
    openGraph: {
      type: "website",
      locale: LOCALES[lang],
      alternateLocale: [LOCALES[lang === "id" ? "en" : "id"]],
      siteName: SITE_NAME,
      title,
      description,
      url: canonical,
      images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [OG_IMAGE],
    },
  }
}

export function homeMetadata(lang: SupportedLanguage): Metadata {
  const title =
    lang === "id"
      ? "Jelajahi Banyuwangi – Dolan Bareng Kang Pir"
      : "Explore Banyuwangi – Tour Guide Banyuwangi"
  return pageMetadata({ lang, path: "", title, description: descriptions[lang] })
}

export function staticPageMetadata(
  lang: SupportedLanguage,
  path: string,
  titles: Record<SupportedLanguage, string>,
  descriptions: Record<SupportedLanguage, string>
): Metadata {
  return pageMetadata({
    lang,
    path,
    title: titles[lang],
    description: descriptions[lang],
  })
}

export type PageCopy = {
  title: string
  intro: string
}

export function pageSeo(
  lang: SupportedLanguage,
  path: string,
  copy: Record<SupportedLanguage, PageCopy>
) {
  return {
    metadata: staticPageMetadata(
      lang,
      path,
      { id: copy.id.title, en: copy.en.title },
      { id: copy.id.intro, en: copy.en.intro }
    ),
    jsonLd: breadcrumbJsonLd(lang, path, copy[lang].title),
  }
}

export function jsonLd(data: Record<string, unknown> | Record<string, unknown>[]) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  )
}

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "TravelAgency",
    name: SITE_NAME,
    url: SITE_URL,
    description: descriptions.id,
    email: "DolanBarengKangPir@gmail.com",
    telephone: "+62 877-7591-6086",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Banyuwangi",
      addressRegion: "Jawa Timur",
      addressCountry: "ID",
    },
    areaServed: { "@type": "Country", name: "Indonesia" },
  }
}

export function breadcrumbJsonLd(lang: SupportedLanguage, path: string, name: string) {
  const segments = path.split("/").filter(Boolean)
  const items = [
    { "@type": "ListItem", position: 1, name: lang === "id" ? "Beranda" : "Home", item: `${SITE_URL}/${lang}` },
  ]
  let current = `/${lang}`
  segments.forEach((segment, index) => {
    current += `/${segment}`
    items.push({
      "@type": "ListItem",
      position: index + 2,
      name: index === segments.length - 1 ? name : segment.replace(/-/g, " "),
      item: `${SITE_URL}${current}`,
    })
  })
  return { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: items }
}
