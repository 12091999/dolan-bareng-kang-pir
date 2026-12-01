"use client"

import { useEffect, useMemo, useState } from "react"
import { createSupabaseBrowserClient } from "@/lib/supabase/client"

type AvailableDate = { travel_date: string; available_slots: number }

function getJakartaDate() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(new Date())
}

function formatDate(value: string, locale: string) {
  const [year, month, day] = value.split("-").map(Number)
  const date = new Date(Date.UTC(year, month - 1, day, 12))
  return new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", timeZone: "UTC" }).format(date)
}

export function AvailabilityPreview({
  tourId,
  bookingType = "individual",
  lang = "id",
}: {
  tourId: string
  bookingType?: "individual" | "package"
  lang?: string
}) {
  const [dates, setDates] = useState<AvailableDate[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const supabase = useMemo(() => createSupabaseBrowserClient(), [])
  const startDate = getJakartaDate()
  const locale = lang === "id" ? "id-ID" : lang
  const isId = lang === "id"

  useEffect(() => {
    if (!supabase) {
      setLoading(false)
      setError(true)
      return
    }

    let active = true
    const loadAvailability = async () => {
      const { data, error: rpcError } = await supabase.rpc("get_tour_available_dates", {
        p_tour_id: tourId,
        p_booking_type: bookingType,
        p_start_date: startDate,
        p_days: 30,
      })
      if (!active) return
      setLoading(false)
      setError(Boolean(rpcError))
      setDates(rpcError ? [] : ((data ?? []) as AvailableDate[]))
    }

    void loadAvailability()
    const interval = window.setInterval(() => void loadAvailability(), 30000)
    return () => {
      active = false
      window.clearInterval(interval)
    }
  }, [supabase, tourId, bookingType, startDate])

  const visibleDates = dates.slice(0, 6)
  const remainingDates = dates.slice(6)

  return (
    <div className="rounded-lg border border-emerald-200/80 bg-emerald-50/70 px-3 py-2 text-emerald-950 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-100">
      <p className="text-xs font-semibold">{isId ? "Tanggal tersedia · 30 hari ke depan" : "Available dates · next 30 days"}</p>
      {loading ? <p className="mt-1 text-xs opacity-75">{isId ? "Memuat ketersediaan…" : "Loading availability…"}</p> : null}
      {error ? <p className="mt-1 text-xs opacity-75">{isId ? "Tanggal tersedia belum dapat dimuat." : "Available dates could not be loaded."}</p> : null}
      {!loading && !error && dates.length === 0 ? <p className="mt-1 text-xs opacity-75">{isId ? "Belum ada tanggal tersedia dalam 30 hari ke depan." : "No dates are available in the next 30 days."}</p> : null}
      {!loading && !error && dates.length > 0 ? (
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          {visibleDates.map(({ travel_date, available_slots }) => (
            <span key={travel_date} className="rounded-full border border-emerald-300/70 bg-white/70 px-2 py-1 text-[11px] font-medium dark:border-emerald-800 dark:bg-emerald-950/60">
              {formatDate(travel_date, locale)}{available_slots > 1 ? (isId ? ` · ${available_slots} slot` : ` · ${available_slots} slots`) : ""}
            </span>
          ))}
          {remainingDates.length > 0 ? (
            <details className="text-xs">
              <summary className="cursor-pointer rounded-full px-2 py-1 font-medium underline underline-offset-2">
                {isId ? `+${remainingDates.length} tanggal` : `+${remainingDates.length} more`}
              </summary>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {remainingDates.map(({ travel_date, available_slots }) => (
                  <span key={travel_date} className="rounded-full border border-emerald-300/70 bg-white/70 px-2 py-1 text-[11px] font-medium dark:border-emerald-800 dark:bg-emerald-950/60">
                    {formatDate(travel_date, locale)}{available_slots > 1 ? (isId ? ` · ${available_slots} slot` : ` · ${available_slots} slots`) : ""}
                  </span>
                ))}
              </div>
            </details>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
