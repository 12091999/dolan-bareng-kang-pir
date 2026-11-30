import { createClient } from "@supabase/supabase-js"

export type PartnerCategory = "dining" | "stay"

export type PartnerRecord = {
  id: string
  category: PartnerCategory
  name: string
  description: string
  location: string
  image_url: string | null
  website_url: string | null
  is_active: boolean
  position: number
}

export async function getPartners(): Promise<PartnerRecord[]> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !anonKey) return []

  try {
    const supabase = createClient(url, anonKey, {
      auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
      global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }) },
    })
    const { data, error } = await supabase
      .from("local_partners")
      .select("id, category, name, description, location, image_url, website_url, is_active, position")
      .eq("is_active", true)
      .order("position", { ascending: true })

    if (error || !data) return []
    return data.filter((item): item is PartnerRecord =>
      (item.category === "dining" || item.category === "stay")
      && typeof item.name === "string"
      && typeof item.description === "string"
      && typeof item.location === "string")
  } catch {
    return []
  }
}
