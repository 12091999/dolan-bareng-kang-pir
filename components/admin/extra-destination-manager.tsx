"use client"

import { useEffect, useMemo, useState } from "react"
import { ChevronDown, ChevronUp, Plus, Save, Trash2 } from "lucide-react"
import { createSupabaseBrowserClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

type Lang = "en" | "id"

type ExtraTranslation = {
  id: string
  language: Lang
  description: string
  stay_note: string
  dining_note: string
}

type ExtraDest = {
  id: string
  slug: string
  name: string
  location: string
  fee_idr: number
  day_rate_idr: number
  image_url: string
  official_url: string
  stay_name: string
  stay_url: string
  food_name: string
  position: number
  extra_destination_translations: ExtraTranslation[]
}

function blankExtra(): ExtraDest {
  return {
    id: `new-${Date.now()}`,
    slug: "",
    name: "",
    location: "",
    fee_idr: 0,
    day_rate_idr: 0,
    image_url: "",
    official_url: "",
    stay_name: "",
    stay_url: "",
    food_name: "",
    position: 99,
    extra_destination_translations: [
      {
        id: `new-tr-en-${Date.now()}`,
        language: "en",
        description: "",
        stay_note: "",
        dining_note: "",
      },
      {
        id: `new-tr-id-${Date.now()}`,
        language: "id",
        description: "",
        stay_note: "",
        dining_note: "",
      },
    ],
  }
}

function TranslationForm({
  tr,
  onChange,
}: {
  tr: ExtraTranslation
  onChange: (field: keyof ExtraTranslation, value: string) => void
}) {
  return (
    <div className="space-y-3">
      <div className="space-y-1">
        <Label>Deskripsi</Label>
        <Textarea
          rows={3}
          value={tr.description}
          onChange={(e) => onChange("description", e.target.value)}
        />
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <Label>Catatan penginapan</Label>
          <Input value={tr.stay_note} onChange={(e) => onChange("stay_note", e.target.value)} />
        </div>
        <div className="space-y-1">
          <Label>Catatan kuliner</Label>
          <Input value={tr.dining_note} onChange={(e) => onChange("dining_note", e.target.value)} />
        </div>
      </div>
    </div>
  )
}

function DestinationCard({
  dest,
  onChange,
  onSave,
  onDelete,
  saving,
}: {
  dest: ExtraDest
  onChange: (d: ExtraDest) => void
  onSave: () => void
  onDelete: () => void
  saving: boolean
}) {
  const [open, setOpen] = useState(dest.id.startsWith("new-"))
  const [lang, setLang] = useState<Lang>("id")

  function set<K extends keyof ExtraDest>(key: K, value: ExtraDest[K]) {
    onChange({ ...dest, [key]: value })
  }

  function setTr(language: Lang, field: keyof ExtraTranslation, value: string) {
    onChange({
      ...dest,
      extra_destination_translations: dest.extra_destination_translations.map((t) =>
        t.language === language ? { ...t, [field]: value } : t
      ),
    })
  }

  const tr = dest.extra_destination_translations.find((t) => t.language === lang) ?? {
    id: `new-tr-${lang}-${Date.now()}`,
    language: lang,
    description: "",
    stay_note: "",
    dining_note: "",
  }

  return (
    <Card>
      <CardHeader className="cursor-pointer pb-3 select-none" onClick={() => setOpen((o) => !o)}>
        <div className="flex items-center justify-between gap-3">
          <CardTitle className="text-base font-semibold">
            {dest.name || <span className="text-muted-foreground italic">Destinasi baru</span>}
          </CardTitle>
          <div className="text-muted-foreground flex shrink-0 items-center gap-2 text-sm">
            <span>Urutan {dest.position}</span>
            {open ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </div>
        </div>
      </CardHeader>

      {open && (
        <CardContent className="space-y-5 pt-0">
          {/* Basic */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <Label>Nama</Label>
              <Input value={dest.name} onChange={(e) => set("name", e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label>Slug</Label>
              <Input value={dest.slug} onChange={(e) => set("slug", e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label>Lokasi</Label>
              <Input value={dest.location} onChange={(e) => set("location", e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label>Urutan (position)</Label>
              <Input
                type="number"
                value={dest.position}
                onChange={(e) => set("position", Number(e.target.value))}
              />
            </div>
          </div>

          {/* Harga */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <Label>Tiket masuk (IDR)</Label>
              <Input
                type="number"
                value={dest.fee_idr}
                onChange={(e) => set("fee_idr", Number(e.target.value))}
              />
            </div>
            <div className="space-y-1">
              <Label>Tarif per hari (IDR)</Label>
              <Input
                type="number"
                value={dest.day_rate_idr}
                onChange={(e) => set("day_rate_idr", Number(e.target.value))}
              />
            </div>
          </div>

          {/* Media & Link */}
          <div className="space-y-3">
            <div className="space-y-1">
              <Label>URL Gambar</Label>
              <Input
                value={dest.image_url}
                onChange={(e) => set("image_url", e.target.value)}
                placeholder="https://res.cloudinary.com/..."
              />
            </div>
            <div className="space-y-1">
              <Label>URL Resmi Destinasi</Label>
              <Input
                value={dest.official_url}
                onChange={(e) => set("official_url", e.target.value)}
                placeholder="https://..."
              />
            </div>
          </div>

          {/* Stay & Food */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <div className="space-y-1">
              <Label>Nama penginapan</Label>
              <Input value={dest.stay_name} onChange={(e) => set("stay_name", e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label>URL penginapan</Label>
              <Input value={dest.stay_url} onChange={(e) => set("stay_url", e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label>Nama tempat makan</Label>
              <Input value={dest.food_name} onChange={(e) => set("food_name", e.target.value)} />
            </div>
          </div>

          {/* Translations */}
          <div>
            <div className="mb-3 flex gap-2">
              {(["id", "en"] as Lang[]).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setLang(l)}
                  className={`rounded-full px-3 py-1 text-sm font-medium transition-colors ${
                    lang === l
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground hover:bg-muted/80"
                  }`}
                >
                  {l === "id" ? "Indonesia" : "English"}
                </button>
              ))}
            </div>
            <TranslationForm tr={tr} onChange={(field, value) => setTr(lang, field, value)} />
          </div>

          {/* Actions */}
          <div className="flex justify-between gap-2 border-t pt-4">
            <Button
              variant="ghost"
              size="sm"
              className="text-destructive hover:text-destructive"
              onClick={onDelete}
              disabled={saving}
            >
              <Trash2 className="mr-1.5 h-4 w-4" />
              Hapus
            </Button>
            <Button size="sm" onClick={onSave} disabled={saving}>
              <Save className="mr-1.5 h-4 w-4" />
              {saving ? "Menyimpan…" : "Simpan"}
            </Button>
          </div>
        </CardContent>
      )}
    </Card>
  )
}

export function ExtraDestinationManager() {
  const client = useMemo(() => createSupabaseBrowserClient(), [])
  const [items, setItems] = useState<ExtraDest[]>([])
  const [savingId, setSavingId] = useState<string | null>(null)
  const [message, setMessage] = useState("")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!client) return
    let active = true
    void (async () => {
      const { data, error } = await client
        .from("extra_destinations")
        .select(
          "id, slug, name, location, fee_idr, day_rate_idr, image_url, official_url, stay_name, stay_url, food_name, position, extra_destination_translations(id, language, description, stay_note, dining_note)"
        )
        .order("position", { ascending: true })
      if (!active) return
      setLoading(false)
      if (error) {
        setMessage(`Tidak dapat memuat data. ${error.message}`)
        return
      }
      setItems(
        (data ?? []).map((d: any) => ({
          ...d,
          image_url: d.image_url ?? "",
          official_url: d.official_url ?? "",
          stay_name: d.stay_name ?? "",
          stay_url: d.stay_url ?? "",
          food_name: d.food_name ?? "",
          extra_destination_translations: (d.extra_destination_translations ?? []).map(
            (t: any) => ({
              ...t,
              stay_note: t.stay_note ?? "",
              dining_note: t.dining_note ?? "",
            })
          ),
        }))
      )
    })()
    return () => {
      active = false
    }
  }, [client])

  function updateItem(updated: ExtraDest) {
    setItems((prev) => prev.map((it) => (it.id === updated.id ? updated : it)))
  }

  async function saveItem(dest: ExtraDest) {
    if (!client) return
    if (!dest.name.trim() || !dest.slug.trim()) {
      setMessage("Nama dan slug wajib diisi.")
      return
    }
    setSavingId(dest.id)
    setMessage("")

    const isNew = dest.id.startsWith("new-")
    const payload = {
      slug: dest.slug.trim(),
      name: dest.name.trim(),
      location: dest.location.trim(),
      fee_idr: dest.fee_idr,
      day_rate_idr: dest.day_rate_idr,
      image_url: dest.image_url || null,
      official_url: dest.official_url || null,
      stay_name: dest.stay_name || null,
      stay_url: dest.stay_url || null,
      food_name: dest.food_name || null,
      position: dest.position,
    }

    let realId = dest.id
    if (isNew) {
      const { data, error } = await client
        .from("extra_destinations")
        .insert(payload)
        .select("id")
        .single()
      if (error) {
        setMessage(`Gagal menyimpan: ${error.message}`)
        setSavingId(null)
        return
      }
      realId = data.id
    } else {
      const { error } = await client.from("extra_destinations").update(payload).eq("id", dest.id)
      if (error) {
        setMessage(`Gagal menyimpan: ${error.message}`)
        setSavingId(null)
        return
      }
    }

    for (const tr of dest.extra_destination_translations) {
      if (!tr.description.trim()) continue
      const isNewTr = tr.id.startsWith("new-")
      const trPayload = {
        destination_id: realId,
        language: tr.language,
        description: tr.description.trim(),
        stay_note: tr.stay_note || null,
        dining_note: tr.dining_note || null,
      }
      if (isNewTr) {
        await client.from("extra_destination_translations").insert(trPayload)
      } else {
        await client
          .from("extra_destination_translations")
          .update({
            description: trPayload.description,
            stay_note: trPayload.stay_note,
            dining_note: trPayload.dining_note,
          })
          .eq("id", tr.id)
      }
    }

    setMessage("Tersimpan.")
    setSavingId(null)
    if (isNew) {
      setItems((prev) => prev.map((it) => (it.id === dest.id ? { ...dest, id: realId } : it)))
    }
  }

  async function deleteItem(dest: ExtraDest) {
    if (!confirm(`Hapus "${dest.name}"?`)) return
    if (!client) return
    if (dest.id.startsWith("new-")) {
      setItems((prev) => prev.filter((it) => it.id !== dest.id))
      return
    }
    setSavingId(dest.id)
    const { error } = await client.from("extra_destinations").delete().eq("id", dest.id)
    setSavingId(null)
    if (error) {
      setMessage(`Gagal menghapus: ${error.message}`)
      return
    }
    setItems((prev) => prev.filter((it) => it.id !== dest.id))
    setMessage("Dihapus.")
  }

  function addNew() {
    setItems((prev) => [blankExtra(), ...prev])
  }

  if (loading) {
    return <p className="text-muted-foreground py-10 text-center text-sm">Memuat data…</p>
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">Extra Destinations</h2>
          <p className="text-muted-foreground text-sm">
            Kelola destinasi tambahan yang muncul di halaman detail tour.
          </p>
        </div>
        <Button size="sm" onClick={addNew}>
          <Plus className="mr-1.5 h-4 w-4" />
          Tambah
        </Button>
      </div>

      {message && (
        <p
          className={`text-sm ${message.startsWith("Gagal") || message.startsWith("Tidak") ? "text-destructive" : "text-green-600"}`}
        >
          {message}
        </p>
      )}

      {items.length === 0 && (
        <p className="text-muted-foreground py-8 text-center text-sm">
          Belum ada extra destination.
        </p>
      )}

      {items.map((dest) => (
        <DestinationCard
          key={dest.id}
          dest={dest}
          onChange={updateItem}
          onSave={() => saveItem(dest)}
          onDelete={() => deleteItem(dest)}
          saving={savingId === dest.id}
        />
      ))}
    </div>
  )
}
