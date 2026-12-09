"use client"

import { useEffect, useMemo, useState } from "react"
import { CalendarDays } from "lucide-react"
import { createSupabaseBrowserClient } from "@/lib/supabase/client"

type Notice = {
  reservation_code: string
  tour_id: string
  tour_name: string
  booking_type: "individual" | "package"
  travel_date: string
  end_date: string
}

function jakartaDate() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(new Date())
}

function formatDate(value: string, lang: string) {
  const [year, month, day] = value.split("-").map(Number)
  return new Intl.DateTimeFormat(lang === "id" ? "id-ID" : "en-US", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, day, 12)))
}

export function BookingNotices({ lang }: { lang: string }) {
  const [notices, setNotices] = useState<Notice[]>([])
  const supabase = useMemo(() => createSupabaseBrowserClient(), [])
  const startDate = jakartaDate()
  const isId = lang === "id"

  useEffect(() => {
    if (!supabase) return
    let active = true
    const load = async () => {
      const { data, error } = await supabase.rpc("get_tour_booking_notices", {
        p_start_date: startDate,
        p_days: 90,
      })
      if (active && !error) setNotices((data ?? []) as Notice[])
    }
    void load()
    const interval = window.setInterval(() => void load(), 30000)
    return () => {
      active = false
      window.clearInterval(interval)
    }
  }, [supabase, startDate])

  if (notices.length === 0) return null

  return (
    <div
      role="status"
      aria-live="polite"
      className="mb-8 space-y-2 rounded-xl border border-amber-300/70 bg-amber-50 p-4 text-sm text-amber-950 sm:p-5"
    >
      {notices.map((notice) => (
        <div key={notice.reservation_code} className="flex items-start gap-3">
          <CalendarDays className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          {notice.booking_type === "package" ? (
            <p>
              {isId
                ? `Semua destinasi terbooking untuk paket ${notice.tour_name} pada ${formatDate(notice.travel_date, lang)}${notice.end_date !== notice.travel_date ? ` sampai ${formatDate(notice.end_date, lang)}` : ""}. Destinasi kembali tersedia setelah tanggal tersebut.`
                : `All destinations are booked for the ${notice.tour_name} package from ${formatDate(notice.travel_date, lang)}${notice.end_date !== notice.travel_date ? ` through ${formatDate(notice.end_date, lang)}` : ""}. Destinations are available again afterward.`}
            </p>
          ) : (
            <p>
              {isId
                ? `${notice.tour_name} terbooking pada ${formatDate(notice.travel_date, lang)}. Destinasi lain tetap tersedia pada tanggal tersebut.`
                : `${notice.tour_name} is booked on ${formatDate(notice.travel_date, lang)}. Other destinations remain available that day.`}
            </p>
          )}
        </div>
      ))}
    </div>
  )
}
