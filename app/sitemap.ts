import type { MetadataRoute } from "next"

const BASE_URL = "https://dolanbarengkangpir.com"
const langs = ["en", "id"] as const
const tourSlugs = ["ijen", "djawatan", "bangsring", "teluk-hijau", "tabuhan", "pulau-merah"]

export default function sitemap(): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = []

  for (const lang of langs) {
    entries.push({
      url: `${BASE_URL}/${lang}`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    })
    entries.push({
      url: `${BASE_URL}/${lang}/explore`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.9,
    })
    entries.push({
      url: `${BASE_URL}/${lang}/about`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.6,
    })
    entries.push({
      url: `${BASE_URL}/${lang}/partners`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.5,
    })

    for (const slug of tourSlugs) {
      entries.push({
        url: `${BASE_URL}/${lang}/explore/${slug}`,
        lastModified: new Date(),
        changeFrequency: "monthly",
        priority: 0.8,
      })
    }
  }

  return entries
}
