"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { CalendarDays, CheckCircle, Clock } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import type { SupportedLanguage } from "@/app/[lang]/dictionaries"
import { AvailabilityBooking } from "@/components/availability-booking"
import { AvailabilityPreview } from "@/components/availability-preview"
import type { PackageScheduleRecord } from "@/lib/package-schedules"
import { createSupabaseBrowserClient } from "@/lib/supabase/client"

const labels: Record<
  string,
  {
    title: string
    intro: string
    schedule: string
    included: string
    day: string
    book: string
    notice: string
  }
> = {
  id: {
    title: "Paket Wisata & Jadwal",
    intro:
      "Pilih dua destinasi dalam satu paket. Harga paket berlaku per orang dengan minimal 4 orang.",
    schedule: "Jadwal perjalanan",
    included: "Termasuk dalam paket",
    day: "Destinasi",
    book: "Tanya harga dan pesan",
    notice:
      "Jam adalah perkiraan dan dapat berubah mengikuti titik penjemputan, cuaca, kondisi laut, lalu lintas, serta aturan pengelola. Konfirmasi jadwal dan harga akhir sebelum memesan.",
  },
  en: {
    title: "Tour Packages & Schedules",
    intro:
      "Choose a two destination route. Package prices are per person for at least four guests.",
    schedule: "Trip schedule",
    included: "Package includes",
    day: "Stop",
    book: "Ask for price and book",
    notice:
      "Times are estimates and may change with pickup location, weather, sea conditions, traffic and site rules. Confirm the final schedule and quote before booking.",
  },
}

const daySchedules = {
  djawatan: [
    ["08:00–09:30", "Pickup and transfer to Djawatan"],
    ["09:30–12:00", "Djawatan Forest visit and free time"],
    ["12:00–13:00", "Included meal"],
    ["13:00–15:30", "Return to Banyuwangi (estimated)"],
  ],
  merah: [
    ["06:30–10:00", "Pickup and drive to Pulau Merah (estimated)"],
    ["10:00–12:00", "Beach visit and free time"],
    ["12:00–13:00", "Included meal"],
    ["13:00–15:30", "Explore the shore and relax"],
    ["15:30–18:30", "Return to Banyuwangi (estimated)"],
  ],
  ijen: [
    ["00:00–01:30", "Night pickup and transfer to Paltuding"],
    ["01:30–02:00", "Ticket and health-document check; prepare safety gear"],
    ["02:00–05:30", "Start hike when the official gate opens; guided ascent"],
    ["05:30–07:00", "Viewpoint and sunrise, subject to access and weather"],
    ["07:00–08:30", "Descend and have the included meal"],
    ["08:30–10:00", "Return to Banyuwangi (estimated)"],
  ],
  tabuhan: [
    ["07:30–08:30", "Pickup and transfer to Kampe Beach, Bangsring"],
    ["08:30–09:00", "Boat safety briefing and snorkeling preparation"],
    ["09:00–09:30", "Boat transfer to Tabuhan Island (weather permitting)"],
    ["09:30–12:00", "Island visit and snorkeling with provided equipment"],
    ["12:00–13:00", "Included meal and rest"],
    ["13:00–15:00", "Return by boat and transfer to Banyuwangi (estimated)"],
  ],
  jagir: [
    ["08:00–09:00", "Pickup and transfer to Jagir Waterfall"],
    ["09:00–12:00", "Waterfall visit and free time"],
    ["12:00–13:00", "Included meal"],
    ["13:00–14:00", "Return to Banyuwangi (estimated)"],
  ],
}

const packages = [
  {
    title: "Djawatan → Pulau Merah (Selatan)",
    days: [daySchedules.djawatan, daySchedules.merah],
    includes: ["Djawatan: entrance ticket and meal", "Pulau Merah: entrance ticket and meal"],
  },
  {
    title: "Ijen → Jagir Waterfall (Barat)",
    days: [daySchedules.ijen, daySchedules.jagir],
    includes: [
      "Ijen: ticket, health certificate, meal, flashlight, gas mask and hiking pole",
      "Jagir Waterfall: entrance ticket and meal",
    ],
  },
  {
    title: "Bangsring → Tabuhan (Utara)",
    days: [daySchedules.tabuhan, daySchedules.tabuhan],
    includes: ["Tabuhan: ticket, return boat/sampan, meal and snorkeling equipment"],
  },
]

export function TourPackages({
  lang,
  schedules,
  packagePrice,
  entranceFee,
}: {
  lang: SupportedLanguage
  schedules?: PackageScheduleRecord[]
  packagePrice: string
  entranceFee: string
}) {
  const [liveSchedules, setLiveSchedules] = useState(schedules ?? [])

  useEffect(() => {
    const supabase = createSupabaseBrowserClient()
    if (!supabase) return

    let active = true
    const refreshSchedules = async () => {
      const { data, error } = await supabase
        .from("tour_packages")
        .select("id, position, title, price_idr, price_usd, days, includes")
        .order("position", { ascending: true })
      if (!active || error || !data?.length) return

      setLiveSchedules(
        data.map((record) => ({
          id: record.id,
          position: record.position,
          title: record.title,
          price_idr: record.price_idr === null ? null : Number(record.price_idr),
          price_usd: record.price_usd === null ? null : Number(record.price_usd),
          days: Array.isArray(record.days) ? record.days : [],
          includes: Array.isArray(record.includes) ? record.includes : [],
        }))
      )
    }

    const channel = supabase
      .channel("public-tour-packages-live")
      .on("postgres_changes", { event: "*", schema: "public", table: "tour_packages" }, () => {
        void refreshSchedules()
      })
      .subscribe()

    return () => {
      active = false
      void supabase.removeChannel(channel)
    }
  }, [])

  const text = labels[lang] ?? labels.en
  const isIndonesian = lang === "id"
  const translateActivity = (activity: string) =>
    isIndonesian
      ? ((
          {
            "Pickup and transfer to Djawatan": "Penjemputan dan perjalanan menuju Djawatan",
            "Djawatan Forest visit and free time": "Kunjungan Hutan Djawatan dan waktu bebas",
            "Included meal": "Makan sesuai paket",
            "Return to Banyuwangi (estimated)": "Kembali ke Banyuwangi (perkiraan)",
            "Pickup and drive to Pulau Merah (estimated)":
              "Penjemputan dan perjalanan ke Pulau Merah (perkiraan)",
            "Beach visit and free time": "Kunjungan pantai dan waktu bebas",
            "Explore the shore and relax": "Menjelajahi pantai dan bersantai",
            "Night pickup and transfer to Paltuding":
              "Penjemputan malam dan perjalanan menuju Paltuding",
            "Ticket and health-document check; prepare safety gear":
              "Pemeriksaan tiket dan surat kesehatan; persiapan perlengkapan keselamatan",
            "Start hike when the official gate opens; guided ascent":
              "Mulai mendaki saat pintu resmi dibuka; pendakian dengan pemandu",
            "Viewpoint and sunrise, subject to access and weather":
              "Menikmati titik pandang dan matahari terbit, sesuai akses dan cuaca",
            "Descend and have the included meal": "Turun dan menikmati makan sesuai paket",
            "Pickup and transfer to Kampe Beach, Bangsring":
              "Penjemputan dan perjalanan ke Pantai Kampe, Bangsring",
            "Boat safety briefing and snorkeling preparation":
              "Arahan keselamatan perahu dan persiapan snorkeling",
            "Boat transfer to Tabuhan Island (weather permitting)":
              "Menyeberang dengan perahu ke Pulau Tabuhan (jika cuaca memungkinkan)",
            "Island visit and snorkeling with provided equipment":
              "Menjelajahi pulau dan snorkeling dengan alat yang disediakan",
            "Included meal and rest": "Makan sesuai paket dan istirahat",
            "Return by boat and transfer to Banyuwangi (estimated)":
              "Kembali dengan perahu lalu ke Banyuwangi (perkiraan)",
          } as Record<string, string>
        )[activity] ?? activity)
      : activity

  const displayPackages = liveSchedules.length
    ? liveSchedules
    : packages.map((tourPackage, index) => ({
        ...tourPackage,
        id: `fallback-${index}`,
        position: index + 1,
        price_idr: null,
        price_usd: null,
        days: tourPackage.days.map((activities) => ({
          activities: activities.map(([time, activity]) => ({ time, activity })),
        })),
      }))
  const formatPackagePrice = (record: PackageScheduleRecord) => {
    if (record.price_idr === null && record.price_usd === null) return packagePrice
    const useUsd = record.price_idr === null || (lang !== "id" && record.price_usd !== null)
    const amount = useUsd ? record.price_usd! : record.price_idr!
    const currency = useUsd ? "USD" : "IDR"
    const locale = lang === "id" ? "id-ID" : "en-US"
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      maximumFractionDigits: currency === "IDR" ? 0 : 2,
    }).format(amount)
  }

  return (
    <section id="tour-packages" className="bg-muted/30 py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 max-w-3xl sm:mb-12">
          <p className="text-primary mb-3 text-sm tracking-widest uppercase">
            Dolan Bareng Kang Pir
          </p>
          <h2 className="mb-4 text-3xl font-bold sm:text-4xl md:text-5xl">{text.title}</h2>
          <p className="text-muted-foreground text-base sm:text-lg">{text.intro}</p>
        </div>
        <div className="grid gap-5 md:grid-cols-2 xl:gap-7 2xl:grid-cols-3">
          {displayPackages.map((tourPackage) => (
            <Card key={tourPackage.id} className="border-0 shadow-md">
              <CardHeader>
                <CardTitle className="text-xl">{tourPackage.title}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <h3 className="mb-3 flex items-center gap-2 font-semibold">
                    <CalendarDays className="text-primary h-4 w-4" />
                    {text.schedule}
                  </h3>
                  <div className="space-y-4">
                    {tourPackage.days.map((day, index) => (
                      <div key={index} className="border-primary/30 border-l-2 pl-4">
                        <p className="mb-2 font-semibold">
                          {text.day} {index + 1}
                        </p>
                        <ul className="space-y-2">
                          {day.activities.map(({ time, activity }, activityIndex) => (
                            <li
                              key={`${time}-${activityIndex}`}
                              className="text-muted-foreground flex gap-2 text-sm"
                            >
                              <Clock className="text-primary mt-0.5 h-4 w-4 shrink-0" />
                              <span>
                                <strong className="text-foreground font-medium">{time}</strong> —{" "}
                                {translateActivity(activity)}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <h3 className="mb-3 font-semibold">{text.included}</h3>
                  <ul className="space-y-2">
                    {tourPackage.includes.map((item) => (
                      <li key={item} className="text-muted-foreground flex gap-2 text-sm">
                        <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-green-600" />
                        {isIndonesian
                          ? item
                              .replace("entrance ticket", "tiket masuk")
                              .replace("meal", "makan")
                              .replace("ticket", "tiket")
                              .replace("return boat/sampan", "perahu/sampan pulang-pergi")
                              .replace("snorkeling equipment", "alat snorkeling")
                              .replace("health certificate", "surat kesehatan")
                              .replace("flashlight", "senter")
                              .replace("gas mask", "masker gas")
                              .replace("hiking pole", "tongkat daki")
                              .replace(" and ", " dan ")
                          : item}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="space-y-3 border-t pt-4">
                  <div className="text-center">
                    <p className="text-primary font-bold">
                      {formatPackagePrice(tourPackage)}
                      <span className="ml-1 text-sm font-medium">
                        {isIndonesian ? "/orang · min. 4 orang" : "/person · min. 4 guests"}
                      </span>
                    </p>
                    <p className="text-muted-foreground text-xs">
                      {isIndonesian
                        ? "Individu: IDR 300.000/orang"
                        : "Individual: IDR 300,000/person"}
                    </p>
                  </div>
                  <AvailabilityPreview
                    tourId={
                      tourPackage.position === 1
                        ? "route-south"
                        : tourPackage.position === 2
                          ? "route-west"
                          : "route-north"
                    }
                    bookingType="package"
                    lang={lang}
                  />
                  <AvailabilityBooking
                    tourId={
                      tourPackage.position === 1
                        ? "route-south"
                        : tourPackage.position === 2
                          ? "route-west"
                          : "route-north"
                    }
                    tourName={tourPackage.title}
                    bookingType="package"
                    tripDays={tourPackage.days.length}
                    reservedTours={
                      tourPackage.position === 1
                        ? ["djawatan", "pulau-merah", "ijen"]
                        : tourPackage.position === 2
                          ? ["tabuhan", "djawatan", "ijen"]
                          : ["djawatan", "ijen", "pulau-merah"]
                    }
                    lang={lang}
                  >
                    <Button className="w-full bg-green-700 hover:bg-green-800">
                      {isIndonesian ? "Pilih tanggal & pesan paket" : "Choose date & book package"}
                    </Button>
                  </AvailabilityBooking>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        <p className="text-muted-foreground mt-8 text-sm">
          {text.notice}{" "}
          <Link
            className="text-primary font-medium underline"
            href="https://ayoketamannasional.kehutanan.go.id/id/taman-wisata-alam/kawah-ijen"
            target="_blank"
            rel="noreferrer"
          >
            Official Ijen operating hours and closure updates
          </Link>
          .
        </p>
      </div>
    </section>
  )
}
