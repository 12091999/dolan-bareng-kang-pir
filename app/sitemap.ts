import type { MetadataRoute } from "next"
import { createClient } from "@supabase/supabase-js"
import { SITE_URL } from "@/lib/seo"
import { supportedLanguages } from "./[lang]/dictionaries"

const FALLBACK_SLUGS = ["ijen", "djawatan", "bangsring", "teluk-hijau", "tabuhan", "pulau-merah"]
const FALLBACK_DATE = new Date("2026-12-20T00:00:00.000Z")

type SitemapPage = {
  path: string
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"]
  priority: number
}

const STATIC_PAGES: SitemapPage[] = [
  { path: "", changeFrequency: "weekly", priority: 1 },
  { path: "/explore", changeFrequency: "weekly", priority: 0.9 },
  { path: "/about", changeFrequency: "monthly", priority: 0.6 },
  { path: "/partners", changeFrequency: "monthly", priority: 0.5 },
  { path: "/contact", changeFrequency: "monthly", priority: 0.5 },
  { path: "/help", changeFrequency: "monthly", priority: 0.5 },
  { path: "/feedback", changeFrequency: "yearly", priority: 0.3 },
  { path: "/privacy", changeFrequency: "yearly", priority: 0.2 },
  { path: "/terms", changeFrequency: "yearly", priority: 0.2 },
  { path: "/cancellation", changeFrequency: "yearly", priority: 0.2 },
]

async function fetchTours(): Promise<{ slug: string; modifiedAt: Date }[]> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  if (!url || !key) return []

  const supabase = createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
  })

  const { data, error } = await supabase
    .from("tours")
    .select("slug, created_at")
    .order("position", { ascending: true })

  if (error || !data) return []

  return data
    .filter((row): row is { slug: string; created_at: string | null } => typeof row.slug === "string")
    .map((row) => ({
      slug: row.slug,
      modifiedAt: row.created_at ? new Date(row.created_at) : FALLBACK_DATE,
    }))
}

function alternates(path: string) {
  const languages: Record<string, string> = {}
  for (const lang of supportedLanguages) {
    languages[lang] = `${SITE_URL}/${lang}${path}`
  }
  return { languages }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = []
  const tours = await fetchTours()
  const tourMap = new Map(tours.map((tour) => [tour.slug, tour.modifiedAt]))
  const slugs = Array.from(new Set([...tourMap.keys(), ...FALLBACK_SLUGS]))
  const buildTime = new Date()

  for (const lang of supportedLanguages) {
    for (const page of STATIC_PAGES) {
      entries.push({
        url: `${SITE_URL}/${lang}${page.path}`,
        lastModified: buildTime,
        changeFrequency: page.changeFrequency,
        priority: page.priority,
        alternates: alternates(page.path),
      })
    }

    for (const slug of slugs) {
      const path = `/explore/${slug}`
      entries.push({
        url: `${SITE_URL}/${lang}${path}`,
        lastModified: tourMap.get(slug) ?? FALLBACK_DATE,
        changeFrequency: "monthly",
        priority: 0.8,
        alternates: alternates(path),
      })
    }
  }

  return entries
}
