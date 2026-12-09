"use client"

import { useEffect, useState } from "react"
import { ChevronDown, Plus, RotateCcw, Save, Trash2 } from "lucide-react"
import type { SupabaseClient } from "@supabase/supabase-js"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { createSupabaseBrowserClient } from "@/lib/supabase/client"
import type {
  PackageScheduleActivity,
  PackageScheduleDay,
  PackageScheduleRecord,
} from "@/lib/package-schedules"
import { PartnerManager } from "@/components/admin/partner-manager"
import { AvailabilityPreview } from "@/components/availability-preview"

type PageState = "starting" | "unavailable" | "checking" | "ready" | "denied" | "error"

function cloneRecord(record: PackageScheduleRecord): PackageScheduleRecord {
  return JSON.parse(JSON.stringify(record)) as PackageScheduleRecord
}

function formatIdrInput(value: number | null) {
  return value === null
    ? ""
    : new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 }).format(value)
}

function parseIdrInput(value: string) {
  const digits = value.replace(/\D/g, "")
  if (!digits) return null
  const parsed = Number(digits)
  return Number.isSafeInteger(parsed) ? parsed : null
}

function getIdrCaretPosition(formatted: string, digitsBeforeCaret: number) {
  if (digitsBeforeCaret === 0) return 0
  let digitsSeen = 0
  for (let index = 0; index < formatted.length; index += 1) {
    if (/\d/.test(formatted[index])) digitsSeen += 1
    if (digitsSeen === digitsBeforeCaret) return index + 1
  }
  return formatted.length
}

export function PackageScheduleEditor() {
  const [client, setClient] = useState<SupabaseClient | null>(null)
  const [pageState, setPageState] = useState<PageState>("starting")
  const [records, setRecords] = useState<PackageScheduleRecord[]>([])
  const [activePackageId, setActivePackageId] = useState<string | null>(null)
  const [drafts, setDrafts] = useState<Record<string, PackageScheduleRecord>>({})
  const [idrInputs, setIdrInputs] = useState<Record<string, string>>({})
  const [usdToIdrRate, setUsdToIdrRate] = useState<number | null>(null)
  const [rateDate, setRateDate] = useState<string | null>(null)
  const [rateUnavailable, setRateUnavailable] = useState(false)
  const [savingId, setSavingId] = useState<string | null>(null)
  const [message, setMessage] = useState("")

  useEffect(() => {
    let active = true
    fetch("/api/exchange-rate", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Kurs tidak tersedia")
        return response.json() as Promise<{ rate: number; date: string }>
      })
      .then(({ rate, date }) => {
        if (!active || !Number.isFinite(rate) || rate <= 0) return
        setUsdToIdrRate(rate)
        setRateDate(date)
      })
      .catch(() => {
        if (active) setRateUnavailable(true)
      })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    let active = true
    const supabase = createSupabaseBrowserClient()
    if (!supabase) {
      setPageState("unavailable")
      return
    }

    setClient(supabase)

    const loadAdmin = async () => {
      if (!active) return
      setPageState("checking")
      setMessage("")
      const { data: userData, error: userError } = await supabase.auth.getUser()
      if (!active) return
      if (userError || !userData.user) {
        setPageState("error")
        setMessage("Sesi tidak ditemukan.")
        return
      }

      const { data: admin, error: adminError } = await supabase
        .from("schedule_admins")
        .select("user_id")
        .eq("user_id", userData.user.id)
        .maybeSingle()
      if (!active) return
      if (adminError) {
        setMessage(`Tidak dapat memeriksa akses admin. ${adminError.message}`)
        setPageState("error")
        return
      }
      if (!admin) {
        setMessage("Akun ini belum terdaftar sebagai admin jadwal.")
        setPageState("denied")
        return
      }

      const { data, error } = await supabase
        .from("tour_packages")
        .select("id, position, title, price_idr, price_usd, days, includes")
        .order("position", { ascending: true })
      if (!active) return
      if (error) {
        setMessage(`Tidak dapat memuat paket. ${error.message}`)
        setPageState("error")
        return
      }
      if (!data?.length) {
        setMessage("Data paket belum tersedia. Jalankan SQL setup.")
        setPageState("error")
        return
      }

      const loaded = data.map((record) => ({
        id: record.id,
        position: record.position,
        title: record.title,
        price_idr: record.price_idr === null ? null : Number(record.price_idr),
        price_usd: record.price_usd === null ? null : Number(record.price_usd),
        days: Array.isArray(record.days) ? (record.days as PackageScheduleDay[]) : [],
        includes: Array.isArray(record.includes) ? (record.includes as string[]) : [],
      }))
      setRecords(loaded)
      setActivePackageId((current) => current ?? loaded[0]?.id ?? null)
      setDrafts(Object.fromEntries(loaded.map((record) => [record.id, cloneRecord(record)])))
      setPageState("ready")
    }

    void loadAdmin()

    return () => {
      active = false
    }
  }, [])

  function updateDraft(
    id: string,
    updater: (record: PackageScheduleRecord) => PackageScheduleRecord
  ) {
    setDrafts((current) => {
      const record = current[id]
      return record ? { ...current, [id]: updater(record) } : current
    })
  }

  function updateActivity(
    id: string,
    dayIndex: number,
    activityIndex: number,
    key: keyof PackageScheduleActivity,
    value: string
  ) {
    updateDraft(id, (record) => ({
      ...record,
      days: record.days.map((day, index) =>
        index !== dayIndex
          ? day
          : {
              ...day,
              activities: day.activities.map((activity, rowIndex) =>
                rowIndex !== activityIndex ? activity : { ...activity, [key]: value }
              ),
            }
      ),
    }))
  }

  function validate(record: PackageScheduleRecord): string | null {
    if (!record.title.trim()) return "Nama paket wajib diisi."
    if (record.price_idr !== null && (!Number.isFinite(record.price_idr) || record.price_idr < 0))
      return "Harga IDR harus berupa angka nol atau lebih."
    if (record.price_usd !== null && (!Number.isFinite(record.price_usd) || record.price_usd < 0))
      return "Harga USD harus berupa angka nol atau lebih."
    if (!record.days.length) return "Paket harus memiliki minimal satu hari perjalanan."
    for (const [dayIndex, day] of record.days.entries()) {
      if (!day.activities.length)
        return `Hari ${dayIndex + 1} harus memiliki minimal satu kegiatan.`
      if (day.activities.some((activity) => !activity.time.trim() || !activity.activity.trim())) {
        return `Lengkapi waktu dan kegiatan pada Hari ${dayIndex + 1}.`
      }
    }
    if (record.includes.some((item) => !item.trim()))
      return "Isi fasilitas yang kosong atau hapus barisnya."
    return null
  }

  async function saveRecord(id: string) {
    if (!client) return
    const draft = drafts[id]
    if (!draft) return
    const validationError = validate(draft)
    if (validationError) {
      setMessage(validationError)
      return
    }

    const saved: PackageScheduleRecord = {
      ...draft,
      title: draft.title.trim(),
      days: draft.days.map((day) => ({
        activities: day.activities.map((activity) => ({
          time: activity.time.trim(),
          activity: activity.activity.trim(),
        })),
      })),
      includes: draft.includes.map((item) => item.trim()),
    }
    setSavingId(id)
    setMessage("")
    const { error } = await client
      .from("tour_packages")
      .upsert({ ...saved, updated_at: new Date().toISOString() })
    setSavingId(null)
    if (error) {
      setMessage(`Jadwal belum tersimpan. ${error.message}`)
      return
    }
    setRecords((current) => current.map((record) => (record.id === id ? saved : record)))
    setDrafts((current) => ({ ...current, [id]: cloneRecord(saved) }))
    setIdrInputs((current) => ({ ...current, [id]: formatIdrInput(saved.price_idr) }))
    setMessage(`Perubahan paket “${saved.title}” sudah tersimpan.`)
  }

  function cancelRecord(id: string) {
    const saved = records.find((record) => record.id === id)
    if (saved) {
      setDrafts((current) => ({ ...current, [id]: cloneRecord(saved) }))
      setIdrInputs((current) => ({ ...current, [id]: formatIdrInput(saved.price_idr) }))
    }
    setMessage("")
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold sm:text-3xl">Jadwal &amp; Harga</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Edit jadwal perjalanan dan fasilitas paket.
        </p>
      </div>

      {pageState === "starting" || pageState === "checking" ? (
        <Card>
          <CardContent className="text-muted-foreground py-8 text-center">
            Memeriksa akses admin…
          </CardContent>
        </Card>
      ) : null}

      {pageState === "unavailable" ? (
        <Card>
          <CardHeader>
            <CardTitle>Supabase belum dikonfigurasi</CardTitle>
          </CardHeader>
          <CardContent className="text-muted-foreground space-y-3 text-sm">
            <p>
              Tambahkan `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` pada
              environment lokal dan Vercel, lalu jalankan SQL setup.
            </p>
            <p>
              Petunjuk lengkap tersedia pada file `docs/supabase-package-schedules.md` di repositori
              proyek.
            </p>
          </CardContent>
        </Card>
      ) : null}

      {pageState === "denied" ? (
        <Card>
          <CardContent className="py-6">
            <p role="alert" className="text-destructive text-sm">
              {message}
            </p>
          </CardContent>
        </Card>
      ) : null}
      {pageState === "error" ? (
        <Card>
          <CardContent className="py-6">
            <p role="alert" className="text-destructive text-sm">
              {message}
            </p>
          </CardContent>
        </Card>
      ) : null}
      {pageState === "ready" && message ? (
        <p role="status" className="bg-background rounded-lg border px-4 py-3 text-sm">
          {message}
        </p>
      ) : null}

      {pageState === "ready" ? (
        <p className="bg-muted text-muted-foreground rounded-lg border px-4 py-3 text-sm">
          {usdToIdrRate !== null ? (
            <>
              Kurs referensi terbaru:{" "}
              <strong className="text-foreground">
                1 USD = Rp
                {new Intl.NumberFormat("id-ID", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                }).format(usdToIdrRate)}
              </strong>
              {rateDate ? ` (tanggal ${rateDate})` : ""}. Harga akan dikonversi otomatis saat salah
              satu kolom diubah.
            </>
          ) : rateUnavailable ? (
            "Kurs USD/IDR tidak tersedia. Harga tetap dapat diisi manual, tetapi konversi otomatis belum aktif."
          ) : (
            "Sedang mengambil kurs USD/IDR terbaru…"
          )}
        </p>
      ) : null}

      {pageState === "ready" ? (
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(16rem,0.32fr)_minmax(0,1fr)]">
          <nav aria-label="Pilih paket untuk diedit" className="min-w-0 lg:sticky lg:top-4">
            <h2 className="text-muted-foreground mb-2 text-sm font-semibold">Daftar paket</h2>
            <div className="flex gap-2 overflow-x-auto pb-2 lg:block lg:space-y-2 lg:overflow-visible">
              {records.map((record) => {
                const selected = activePackageId === record.id
                const draft = drafts[record.id]
                return (
                  <button
                    key={record.id}
                    type="button"
                    onClick={() => setActivePackageId(record.id)}
                    aria-current={selected ? "true" : undefined}
                    className={`min-w-56 flex-1 rounded-lg border p-3 text-left transition lg:w-full lg:flex-none ${selected ? "border-primary bg-primary/10 text-foreground shadow" : "hover:bg-muted"}`}
                  >
                    <span className="block font-semibold">{draft?.title || record.title}</span>
                    <span className="text-muted-foreground mt-1 block text-xs">
                      {draft?.days.length ?? 0} hari · {draft?.includes.length ?? 0} fasilitas
                    </span>
                  </button>
                )
              })}
            </div>
          </nav>
          <div className="min-w-0 space-y-5">
            {records
              .filter((record) => record.id === activePackageId)
              .map((record) => {
                const draft = drafts[record.id]
                if (!draft) return null
                return (
                  <Card key={record.id}>
                    <CardHeader className="flex-row items-center justify-between gap-3 py-4">
                      <div className="min-w-0">
                        <CardTitle className="text-lg">{draft.title}</CardTitle>
                        <p className="text-muted-foreground mt-1 text-sm">
                          {draft.days.length} hari · {draft.includes.length} fasilitas
                        </p>
                      </div>
                      <span className="shrink-0 rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-800">
                        Sedang diedit
                      </span>
                    </CardHeader>
                    {activePackageId === record.id ? (
                      <CardContent className="space-y-7">
                        <div className="bg-background/95 sticky top-2 z-10 flex flex-col-reverse gap-2 rounded-lg border p-3 backdrop-blur sm:flex-row sm:justify-end">
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => cancelRecord(record.id)}
                            disabled={savingId === record.id}
                          >
                            <RotateCcw className="mr-2 h-4 w-4" />
                            Batalkan
                          </Button>
                          <Button
                            type="button"
                            onClick={() => void saveRecord(record.id)}
                            disabled={savingId === record.id}
                            className="sm:min-w-36"
                          >
                            <Save className="mr-2 h-4 w-4" />
                            {savingId === record.id ? "Menyimpan…" : "Simpan paket"}
                          </Button>
                        </div>
                        <AvailabilityPreview
                          tourId={
                            record.position === 1
                              ? "route-south"
                              : record.position === 2
                                ? "route-west"
                                : "route-north"
                          }
                          bookingType="package"
                          lang="id"
                        />
                        <div className="space-y-2">
                          <Label htmlFor={`${record.id}-title`}>Nama paket</Label>
                          <Input
                            id={`${record.id}-title`}
                            value={draft.title}
                            onChange={(event) =>
                              updateDraft(record.id, (current) => ({
                                ...current,
                                title: event.target.value,
                              }))
                            }
                          />
                        </div>

                        <section className="space-y-3">
                          <h2 className="text-lg font-semibold">Harga paket</h2>
                          <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-2">
                              <Label htmlFor={`${record.id}-price-idr`}>Harga dalam IDR (Rp)</Label>
                              <Input
                                id={`${record.id}-price-idr`}
                                type="text"
                                inputMode="numeric"
                                placeholder="Contoh: 10.000"
                                value={idrInputs[record.id] ?? formatIdrInput(draft.price_idr)}
                                onChange={(event) => {
                                  const input = event.currentTarget
                                  const rawValue = input.value
                                  const digitsBeforeCaret = rawValue
                                    .slice(0, input.selectionStart ?? rawValue.length)
                                    .replace(/\D/g, "").length
                                  const priceIdr = parseIdrInput(rawValue)
                                  const formattedValue = formatIdrInput(priceIdr)
                                  setIdrInputs((current) => ({
                                    ...current,
                                    [record.id]: formattedValue,
                                  }))
                                  updateDraft(record.id, (current) => ({
                                    ...current,
                                    price_idr: priceIdr,
                                    price_usd:
                                      priceIdr === null
                                        ? null
                                        : usdToIdrRate
                                          ? Math.round((priceIdr / usdToIdrRate) * 100) / 100
                                          : current.price_usd,
                                  }))
                                  window.requestAnimationFrame(() => {
                                    const updatedInput = document.getElementById(
                                      `${record.id}-price-idr`
                                    ) as HTMLInputElement | null
                                    if (updatedInput) {
                                      const caret = getIdrCaretPosition(
                                        formattedValue,
                                        digitsBeforeCaret
                                      )
                                      updatedInput.setSelectionRange(caret, caret)
                                    }
                                  })
                                }}
                                onBlur={() =>
                                  setIdrInputs((current) => ({
                                    ...current,
                                    [record.id]: formatIdrInput(
                                      drafts[record.id]?.price_idr ?? null
                                    ),
                                  }))
                                }
                              />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor={`${record.id}-price-usd`}>
                                Harga dalam Dollar (USD)
                              </Label>
                              <Input
                                id={`${record.id}-price-usd`}
                                type="number"
                                min="0"
                                step="0.01"
                                inputMode="decimal"
                                placeholder="Contoh: 95"
                                value={draft.price_usd ?? ""}
                                onChange={(event) => {
                                  const priceUsd =
                                    event.target.value === "" ? null : Number(event.target.value)
                                  const priceIdr =
                                    priceUsd === null
                                      ? null
                                      : usdToIdrRate
                                        ? Math.round(priceUsd * usdToIdrRate)
                                        : draft.price_idr
                                  updateDraft(record.id, (current) => ({
                                    ...current,
                                    price_usd: priceUsd,
                                    price_idr: priceIdr,
                                  }))
                                  setIdrInputs((current) => ({
                                    ...current,
                                    [record.id]: formatIdrInput(priceIdr),
                                  }))
                                }}
                              />
                            </div>
                          </div>
                          <p className="text-muted-foreground text-xs">
                            Nilai IDR ditampilkan dengan pemisah ribuan, misalnya 10.000. Mengubah
                            IDR atau USD akan menghitung ulang kolom lainnya menggunakan kurs
                            referensi terbaru.
                          </p>
                        </section>

                        <div className="space-y-5">
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <h2 className="text-lg font-semibold">Jadwal perjalanan</h2>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() =>
                                updateDraft(record.id, (current) => ({
                                  ...current,
                                  days: [...current.days, { activities: [] }],
                                }))
                              }
                            >
                              <Plus className="mr-1 h-4 w-4" />
                              Tambah hari
                            </Button>
                          </div>
                          {draft.days.map((day: PackageScheduleDay, dayIndex: number) => (
                            <section
                              key={dayIndex}
                              className="space-y-4 rounded-xl border p-4 sm:p-5"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-3">
                                <h3 className="font-semibold">Hari {dayIndex + 1}</h3>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  className="text-destructive hover:text-destructive"
                                  onClick={() =>
                                    updateDraft(record.id, (current) => ({
                                      ...current,
                                      days: current.days.filter((_, index) => index !== dayIndex),
                                    }))
                                  }
                                >
                                  <Trash2 className="mr-1 h-4 w-4" />
                                  Hapus hari
                                </Button>
                              </div>
                              <div className="space-y-3">
                                {day.activities.map((activity, activityIndex) => (
                                  <div
                                    key={activityIndex}
                                    className="bg-muted/40 grid gap-3 rounded-lg p-3 sm:grid-cols-[minmax(7rem,0.3fr)_minmax(0,1fr)_auto] sm:items-end"
                                  >
                                    <div className="space-y-2">
                                      <Label
                                        htmlFor={`${record.id}-${dayIndex}-${activityIndex}-time`}
                                      >
                                        Jam
                                      </Label>
                                      <Input
                                        id={`${record.id}-${dayIndex}-${activityIndex}-time`}
                                        value={activity.time}
                                        onChange={(event) =>
                                          updateActivity(
                                            record.id,
                                            dayIndex,
                                            activityIndex,
                                            "time",
                                            event.target.value
                                          )
                                        }
                                        placeholder="09.00–10.00"
                                      />
                                    </div>
                                    <div className="space-y-2">
                                      <Label
                                        htmlFor={`${record.id}-${dayIndex}-${activityIndex}-activity`}
                                      >
                                        Kegiatan
                                      </Label>
                                      <Input
                                        id={`${record.id}-${dayIndex}-${activityIndex}-activity`}
                                        value={activity.activity}
                                        onChange={(event) =>
                                          updateActivity(
                                            record.id,
                                            dayIndex,
                                            activityIndex,
                                            "activity",
                                            event.target.value
                                          )
                                        }
                                        placeholder="Penjemputan, waktu bebas, makan, perjalanan pulang…"
                                      />
                                    </div>
                                    <Button
                                      type="button"
                                      variant="ghost"
                                      size="icon"
                                      aria-label={`Hapus kegiatan ${activityIndex + 1} Hari ${dayIndex + 1}`}
                                      className="text-destructive hover:text-destructive sm:mb-0.5"
                                      onClick={() =>
                                        updateDraft(record.id, (current) => ({
                                          ...current,
                                          days: current.days.map((currentDay, index) =>
                                            index !== dayIndex
                                              ? currentDay
                                              : {
                                                  ...currentDay,
                                                  activities: currentDay.activities.filter(
                                                    (_, rowIndex) => rowIndex !== activityIndex
                                                  ),
                                                }
                                          ),
                                        }))
                                      }
                                    >
                                      <Trash2 className="h-4 w-4" />
                                    </Button>
                                  </div>
                                ))}
                              </div>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() =>
                                  updateDraft(record.id, (current) => ({
                                    ...current,
                                    days: current.days.map((currentDay, index) =>
                                      index !== dayIndex
                                        ? currentDay
                                        : {
                                            ...currentDay,
                                            activities: [
                                              ...currentDay.activities,
                                              { time: "", activity: "" },
                                            ],
                                          }
                                    ),
                                  }))
                                }
                              >
                                <Plus className="mr-1 h-4 w-4" />
                                Tambah kegiatan
                              </Button>
                            </section>
                          ))}
                        </div>

                        <section className="space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <h2 className="text-lg font-semibold">Termasuk dalam paket</h2>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() =>
                                updateDraft(record.id, (current) => ({
                                  ...current,
                                  includes: [...current.includes, ""],
                                }))
                              }
                            >
                              <Plus className="mr-1 h-4 w-4" />
                              Tambah fasilitas
                            </Button>
                          </div>
                          {draft.includes.map((item, itemIndex) => (
                            <div
                              key={itemIndex}
                              className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end"
                            >
                              <div className="space-y-2">
                                <Label htmlFor={`${record.id}-include-${itemIndex}`}>
                                  Fasilitas {itemIndex + 1}
                                </Label>
                                <Input
                                  id={`${record.id}-include-${itemIndex}`}
                                  value={item}
                                  onChange={(event) =>
                                    updateDraft(record.id, (current) => ({
                                      ...current,
                                      includes: current.includes.map((value, index) =>
                                        index === itemIndex ? event.target.value : value
                                      ),
                                    }))
                                  }
                                />
                              </div>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                aria-label={`Hapus fasilitas ${itemIndex + 1}`}
                                className="text-destructive hover:text-destructive"
                                onClick={() =>
                                  updateDraft(record.id, (current) => ({
                                    ...current,
                                    includes: current.includes.filter(
                                      (_, index) => index !== itemIndex
                                    ),
                                  }))
                                }
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          ))}
                        </section>
                      </CardContent>
                    ) : null}
                  </Card>
                )
              })}
          </div>
        </div>
      ) : null}
      {pageState === "ready" ? (
        <details className="group rounded-xl border p-4">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-lg font-semibold [&::-webkit-details-marker]:hidden">
            Kelola mitra tempat makan &amp; penginapan
            <ChevronDown className="h-5 w-5 shrink-0 transition-transform group-open:rotate-180" />
          </summary>
          <div className="mt-5">
            <PartnerManager />
          </div>
        </details>
      ) : null}
    </div>
  )
}
