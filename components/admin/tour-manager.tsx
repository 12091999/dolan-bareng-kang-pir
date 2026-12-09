"use client"

import Image from "next/image"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { ChevronDown, ChevronUp, Loader2, Plus, Save, Trash2, Upload } from "lucide-react"
import { createSupabaseBrowserClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

type Lang = "en" | "id"

type TourTranslation = {
  id: string
  language: Lang
  title: string
  description: string
}

type ItineraryItem = {
  id: string
  language: Lang
  position: number
  item: string
}

type IncludedItem = {
  id: string
  language: Lang
  position: number
  item: string
}

type Tour = {
  id: string
  slug: string
  duration_hours: number
  difficulty: string
  price_idr: number
  max_people: number
  rating: number
  image_url: string | null
  position: number
  tour_translations: TourTranslation[]
  tour_itinerary_items: ItineraryItem[]
  tour_included_items: IncludedItem[]
}

function ItemList({
  items,
  onAdd,
  onChange,
  onDelete,
  onMove,
}: {
  items: { id: string; item: string; position: number }[]
  onAdd: () => void
  onChange: (id: string, value: string) => void
  onDelete: (id: string) => void
  onMove: (id: string, direction: "up" | "down") => void
}) {
  const sorted = [...items].sort((a, b) => a.position - b.position)
  return (
    <div className="space-y-2">
      {sorted.map((item, index) => (
        <div key={item.id} className="flex items-center gap-2">
          <div className="flex flex-col gap-1">
            <button
              type="button"
              disabled={index === 0}
              onClick={() => onMove(item.id, "up")}
              className="hover:bg-muted rounded p-0.5 disabled:opacity-30"
            >
              <ChevronUp className="h-3 w-3" />
            </button>
            <button
              type="button"
              disabled={index === sorted.length - 1}
              onClick={() => onMove(item.id, "down")}
              className="hover:bg-muted rounded p-0.5 disabled:opacity-30"
            >
              <ChevronDown className="h-3 w-3" />
            </button>
          </div>
          <Input
            value={item.item}
            onChange={(e) => onChange(item.id, e.target.value)}
            className="flex-1 text-sm"
          />
          <button
            type="button"
            onClick={() => onDelete(item.id)}
            className="text-destructive hover:opacity-70"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ))}
      <Button type="button" variant="outline" size="sm" onClick={onAdd}>
        <Plus className="mr-1 h-3 w-3" />
        Tambah baris
      </Button>
    </div>
  )
}

export function TourManager() {
  const supabase = useMemo(() => createSupabaseBrowserClient(), [])
  const [tours, setTours] = useState<Tour[]>([])
  const [activeTourId, setActiveTourId] = useState<string | null>(null)
  const [drafts, setDrafts] = useState<Record<string, Tour>>({})
  const [saving, setSaving] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)
  const [message, setMessage] = useState<{ id: string; text: string; ok: boolean } | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const load = useCallback(async () => {
    if (!supabase) return
    const { data, error } = await supabase
      .from("tours")
      .select(
        "id,slug,duration_hours,difficulty,price_idr,max_people,rating,image_url,position,tour_translations(id,language,title,description),tour_itinerary_items(id,language,position,item),tour_included_items(id,language,position,item)"
      )
      .order("position", { ascending: true })
    if (error || !data) return
    setTours(data as Tour[])
  }, [supabase])

  useEffect(() => {
    void load()
  }, [load])

  const draft = activeTourId
    ? (drafts[activeTourId] ?? tours.find((t) => t.id === activeTourId) ?? null)
    : null

  function setDraft(update: Partial<Tour>) {
    if (!activeTourId) return
    const base = drafts[activeTourId] ?? tours.find((t) => t.id === activeTourId)!
    setDrafts((prev) => ({ ...prev, [activeTourId]: { ...base, ...update } }))
  }

  function setTranslation(lang: Lang, field: keyof TourTranslation, value: string) {
    if (!draft) return
    const updated = draft.tour_translations.map((t) =>
      t.language === lang ? { ...t, [field]: value } : t
    )
    setDraft({ tour_translations: updated })
  }

  function makeItemUpdater(field: "tour_itinerary_items" | "tour_included_items", lang: Lang) {
    const getItems = () => (draft?.[field] ?? []).filter((i) => i.language === lang)
    const otherItems = () => (draft?.[field] ?? []).filter((i) => i.language !== lang)

    return {
      add() {
        const existing = getItems()
        const newItem = {
          id: `new-${Date.now()}-${Math.random()}`,
          language: lang,
          position: (existing.length > 0 ? Math.max(...existing.map((i) => i.position)) : 0) + 1,
          item: "",
        }
        setDraft({ [field]: [...otherItems(), ...existing, newItem] } as Partial<Tour>)
      },
      change(id: string, value: string) {
        const updated = (draft?.[field] ?? []).map((i) => (i.id === id ? { ...i, item: value } : i))
        setDraft({ [field]: updated } as Partial<Tour>)
      },
      delete(id: string) {
        const remaining = getItems()
          .filter((i) => i.id !== id)
          .map((i, idx) => ({ ...i, position: idx + 1 }))
        setDraft({ [field]: [...otherItems(), ...remaining] } as Partial<Tour>)
      },
      move(id: string, direction: "up" | "down") {
        const sorted = [...getItems()].sort((a, b) => a.position - b.position)
        const idx = sorted.findIndex((i) => i.id === id)
        if (idx < 0) return
        const swapIdx = direction === "up" ? idx - 1 : idx + 1
        if (swapIdx < 0 || swapIdx >= sorted.length) return
        const a = sorted[idx],
          b = sorted[swapIdx]
        sorted[idx] = { ...b, position: a.position }
        sorted[swapIdx] = { ...a, position: b.position }
        setDraft({ [field]: [...otherItems(), ...sorted] } as Partial<Tour>)
      },
    }
  }

  async function uploadImage(tourId: string, file: File) {
    setUploading(true)
    const tour = drafts[tourId] ?? tours.find((t) => t.id === tourId)
    const form = new FormData()
    form.append("file", file)
    form.append("folder", "tours")
    if (tour?.slug) form.append("public_id", tour.slug)
    const res = await fetch("/api/admin/upload-image", { method: "POST", body: form })
    const json = (await res.json()) as { url?: string; error?: string }
    setUploading(false)
    if (!res.ok || !json.url) {
      setMessage({ id: tourId, text: json.error ?? "Upload gagal.", ok: false })
      return
    }
    setDraft({ image_url: json.url })
    setMessage({ id: tourId, text: "Gambar berhasil diupload.", ok: true })
  }

  async function save(tourId: string) {
    if (!supabase) return
    const d = drafts[tourId]
    if (!d) return
    setSaving(tourId)
    setMessage(null)

    const { error: tourError } = await supabase
      .from("tours")
      .update({
        duration_hours: d.duration_hours,
        difficulty: d.difficulty,
        price_idr: d.price_idr,
        max_people: d.max_people,
        rating: d.rating,
        image_url: d.image_url,
        position: d.position,
      })
      .eq("id", tourId)

    if (tourError) {
      setMessage({ id: tourId, text: `Gagal menyimpan: ${tourError.message}`, ok: false })
      setSaving(null)
      return
    }

    for (const tr of d.tour_translations) {
      await supabase
        .from("tour_translations")
        .upsert(
          {
            id: tr.id,
            tour_id: tourId,
            language: tr.language,
            title: tr.title,
            description: tr.description,
          },
          { onConflict: "tour_id,language" }
        )
    }

    const originalItinerary = tours.find((t) => t.id === tourId)?.tour_itinerary_items ?? []
    const deletedItinerary = originalItinerary.filter(
      (o) => !d.tour_itinerary_items.some((n) => n.id === o.id)
    )
    for (const item of deletedItinerary)
      await supabase.from("tour_itinerary_items").delete().eq("id", item.id)
    for (const item of d.tour_itinerary_items) {
      if (item.id.startsWith("new-")) {
        await supabase
          .from("tour_itinerary_items")
          .insert({
            tour_id: tourId,
            language: item.language,
            position: item.position,
            item: item.item,
          })
      } else {
        await supabase
          .from("tour_itinerary_items")
          .update({ position: item.position, item: item.item })
          .eq("id", item.id)
      }
    }

    const originalIncluded = tours.find((t) => t.id === tourId)?.tour_included_items ?? []
    const deletedIncluded = originalIncluded.filter(
      (o) => !d.tour_included_items.some((n) => n.id === o.id)
    )
    for (const item of deletedIncluded)
      await supabase.from("tour_included_items").delete().eq("id", item.id)
    for (const item of d.tour_included_items) {
      if (item.id.startsWith("new-")) {
        await supabase
          .from("tour_included_items")
          .insert({
            tour_id: tourId,
            language: item.language,
            position: item.position,
            item: item.item,
          })
      } else {
        await supabase
          .from("tour_included_items")
          .update({ position: item.position, item: item.item })
          .eq("id", item.id)
      }
    }

    await load()
    setDrafts((prev) => {
      const next = { ...prev }
      delete next[tourId]
      return next
    })
    setMessage({ id: tourId, text: "Tersimpan.", ok: true })
    setSaving(null)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold sm:text-3xl">Kelola Tour</h1>
        <p className="text-muted-foreground mt-1 text-sm">Edit data, deskripsi, dan gambar tour.</p>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {tours.map((tour) => (
          <Button
            key={tour.id}
            variant={activeTourId === tour.id ? "default" : "outline"}
            size="sm"
            onClick={() => setActiveTourId(activeTourId === tour.id ? null : tour.id)}
          >
            {tour.slug}
            {drafts[tour.id] ? " *" : ""}
          </Button>
        ))}
      </div>

      {!draft && (
        <Card>
          <CardContent className="text-muted-foreground py-8 text-center text-sm">
            Pilih tour di atas untuk mengedit datanya.
          </CardContent>
        </Card>
      )}

      {draft && activeTourId && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between gap-3">
              <span>{draft.slug}</span>
              <Button
                onClick={() => void save(activeTourId)}
                disabled={saving === activeTourId || !drafts[activeTourId]}
              >
                {saving === activeTourId ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Save className="mr-2 h-4 w-4" />
                )}
                Simpan
              </Button>
            </CardTitle>
            {message?.id === activeTourId && (
              <p className={`text-sm ${message.ok ? "text-green-600" : "text-destructive"}`}>
                {message.text}
              </p>
            )}
          </CardHeader>
          <CardContent className="space-y-8">
            {/* Image */}
            <section className="space-y-3">
              <h2 className="font-semibold">Gambar</h2>
              {draft.image_url && (
                <div className="relative h-48 w-full overflow-hidden rounded-lg">
                  <Image
                    src={draft.image_url}
                    alt={draft.slug}
                    fill
                    className="object-cover"
                    sizes="100vw"
                  />
                </div>
              )}
              <div className="flex items-center gap-3">
                <Input
                  value={draft.image_url ?? ""}
                  onChange={(e) => setDraft({ image_url: e.target.value })}
                  placeholder="https://res.cloudinary.com/..."
                  className="text-sm"
                />
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (file) void uploadImage(activeTourId, file)
                    e.target.value = ""
                  }}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={uploading}
                  onClick={() => fileInputRef.current?.click()}
                >
                  {uploading ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Upload className="mr-2 h-4 w-4" />
                  )}
                  Upload
                </Button>
              </div>
              <p className="text-muted-foreground text-xs">
                Gambar akan dikonversi ke WebP dan disimpan di Cloudinary.
              </p>
            </section>

            {/* Basic fields */}
            <section className="space-y-3">
              <h2 className="font-semibold">Info dasar</h2>
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-1">
                  <Label className="text-xs">Durasi (jam)</Label>
                  <Input
                    type="number"
                    value={draft.duration_hours}
                    onChange={(e) => setDraft({ duration_hours: Number(e.target.value) })}
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Difficulty</Label>
                  <Input
                    value={draft.difficulty}
                    onChange={(e) => setDraft({ difficulty: e.target.value })}
                    placeholder="Easy / Moderate / Hard"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Harga (IDR)</Label>
                  <Input
                    type="number"
                    value={draft.price_idr}
                    onChange={(e) => setDraft({ price_idr: Number(e.target.value) })}
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Maks. orang</Label>
                  <Input
                    type="number"
                    value={draft.max_people}
                    onChange={(e) => setDraft({ max_people: Number(e.target.value) })}
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Rating</Label>
                  <Input
                    type="number"
                    step="0.1"
                    min="0"
                    max="5"
                    value={draft.rating}
                    onChange={(e) => setDraft({ rating: Number(e.target.value) })}
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Posisi urutan</Label>
                  <Input
                    type="number"
                    value={draft.position}
                    onChange={(e) => setDraft({ position: Number(e.target.value) })}
                  />
                </div>
              </div>
            </section>

            {/* Translations */}
            {(["id", "en"] as Lang[]).map((lang) => {
              const tr = draft.tour_translations.find((t) => t.language === lang)
              if (!tr) return null
              return (
                <section key={lang} className="space-y-3">
                  <h2 className="font-semibold">
                    {lang === "id" ? "Bahasa Indonesia" : "English"}
                  </h2>
                  <div className="space-y-1">
                    <Label className="text-xs">Judul</Label>
                    <Input
                      value={tr.title}
                      onChange={(e) => setTranslation(lang, "title", e.target.value)}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Deskripsi</Label>
                    <Textarea
                      rows={3}
                      value={tr.description}
                      onChange={(e) => setTranslation(lang, "description", e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs">Itinerary</Label>
                    {(() => {
                      const u = makeItemUpdater("tour_itinerary_items", lang)
                      return (
                        <ItemList
                          items={draft.tour_itinerary_items.filter((i) => i.language === lang)}
                          onAdd={u.add}
                          onChange={u.change}
                          onDelete={u.delete}
                          onMove={u.move}
                        />
                      )
                    })()}
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs">Termasuk dalam paket</Label>
                    {(() => {
                      const u = makeItemUpdater("tour_included_items", lang)
                      return (
                        <ItemList
                          items={draft.tour_included_items.filter((i) => i.language === lang)}
                          onAdd={u.add}
                          onChange={u.change}
                          onDelete={u.delete}
                          onMove={u.move}
                        />
                      )
                    })()}
                  </div>
                </section>
              )
            })}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
