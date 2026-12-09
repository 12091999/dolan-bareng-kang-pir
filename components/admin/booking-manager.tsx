"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { Check, Trash2, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { createSupabaseBrowserClient } from "@/lib/supabase/client"

type Reservation = {
  id: string
  reservation_code: string
  tour_id: string
  tour_name: string
  booking_type: "individual" | "package"
  travel_date: string
  trip_days: number
  time_slot: string
  party_size: number
  customer_name: string
  phone: string
  email: string | null
  status: "pending" | "approved" | "rejected" | "completed"
  created_at: string
}

function getLastTripDate(startDate: string, days: number) {
  const [year, month, day] = startDate.split("-").map(Number)
  const date = new Date(Date.UTC(year, month - 1, day + days - 1, 12))
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date)
}

export function BookingManager() {
  const supabase = useMemo(() => createSupabaseBrowserClient(), [])
  const [reservations, setReservations] = useState<Reservation[]>([])
  const [message, setMessage] = useState("")
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState("")

  const load = useCallback(async () => {
    if (!supabase) {
      setMessage("Supabase belum dikonfigurasi.")
      setLoading(false)
      return
    }
    const { data, error } = await supabase
      .from("tour_reservations")
      .select(
        "id,reservation_code,tour_id,tour_name,booking_type,travel_date,trip_days,time_slot,party_size,customer_name,phone,email,status,created_at"
      )
      .order("created_at", { ascending: false })
      .limit(100)
    if (error) setMessage(`Tidak dapat memuat pesanan. ${error.message}`)
    else {
      setReservations((data ?? []) as Reservation[])
      setMessage("")
    }
    setLoading(false)
  }, [supabase])

  useEffect(() => {
    void load()
  }, [load])

  const setStatus = async (
    reservation: Reservation,
    status: "approved" | "rejected" | "completed"
  ) => {
    if (!supabase) return
    setBusyId(reservation.id)
    const { error } = await supabase
      .from("tour_reservations")
      .update({ status })
      .eq("id", reservation.id)
      .eq("status", reservation.status)
    setBusyId("")
    if (error) setMessage(`Status pesanan gagal diperbarui. ${error.message}`)
    else await load()
  }

  const deleteReservation = async (reservation: Reservation) => {
    if (
      !supabase ||
      !window.confirm(
        `Hapus pesanan ${reservation.reservation_code}? Tindakan ini tidak dapat dibatalkan.`
      )
    )
      return
    setBusyId(reservation.id)
    const { error } = await supabase.from("tour_reservations").delete().eq("id", reservation.id)
    setBusyId("")
    if (error) setMessage(`Pesanan gagal dihapus. ${error.message}`)
    else await load()
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold sm:text-3xl">Persetujuan Pesanan</h1>
        <p className="text-muted-foreground mt-1 text-sm">Kelola status pesanan yang masuk.</p>
      </div>
      {message ? (
        <p role="status" className="rounded-lg border p-3 text-sm">
          {message}
        </p>
      ) : null}
      {loading ? (
        <Card>
          <CardContent className="py-8 text-center">Memuat pesanan…</CardContent>
        </Card>
      ) : null}
      {!loading ? (
        <section className="space-y-4">
          {reservations.length === 0 ? (
            <Card>
              <CardContent className="text-muted-foreground py-8 text-center">
                Belum ada pesanan.
              </CardContent>
            </Card>
          ) : null}
          {reservations.map((reservation) => (
            <Card key={reservation.id}>
              <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3">
                <div>
                  <CardTitle className="text-lg">{reservation.tour_name}</CardTitle>
                  <p className="text-muted-foreground text-sm">
                    Kode {reservation.reservation_code} ·{" "}
                    {reservation.status === "pending"
                      ? "Menunggu"
                      : reservation.status === "approved"
                        ? "Disetujui"
                        : reservation.status === "completed"
                          ? "Selesai"
                          : "Ditolak"}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {reservation.status === "pending" ? (
                    <>
                      <Button
                        disabled={busyId === reservation.id}
                        onClick={() => void setStatus(reservation, "approved")}
                      >
                        <Check className="mr-1 h-4 w-4" />
                        Setujui
                      </Button>
                      <Button
                        variant="outline"
                        disabled={busyId === reservation.id}
                        onClick={() => void setStatus(reservation, "rejected")}
                      >
                        <X className="mr-1 h-4 w-4" />
                        Tolak
                      </Button>
                    </>
                  ) : null}
                  {reservation.status === "approved" ? (
                    <Button
                      variant="outline"
                      disabled={busyId === reservation.id}
                      onClick={() => void setStatus(reservation, "completed")}
                    >
                      <Check className="mr-1 h-4 w-4" />
                      Selesai dijalankan
                    </Button>
                  ) : null}
                  <Button
                    variant="destructive"
                    disabled={busyId === reservation.id}
                    onClick={() => void deleteReservation(reservation)}
                  >
                    <Trash2 className="mr-1 h-4 w-4" />
                    Hapus pesanan
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="grid gap-2 text-sm sm:grid-cols-2">
                <p>
                  Tanggal: {reservation.travel_date}
                  {reservation.trip_days > 1
                    ? ` – ${getLastTripDate(reservation.travel_date, reservation.trip_days)} (${reservation.trip_days} hari)`
                    : ""}
                </p>
                <p>
                  Waktu: {reservation.time_slot} · {reservation.party_size} peserta ·{" "}
                  {reservation.booking_type === "package" ? "Paket" : "Individu"}
                </p>
                <p>Nama: {reservation.customer_name}</p>
                <p>WhatsApp: {reservation.phone}</p>
                {reservation.email ? <p>Email: {reservation.email}</p> : null}
              </CardContent>
            </Card>
          ))}
        </section>
      ) : null}
    </div>
  )
}
