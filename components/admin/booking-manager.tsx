"use client"

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react"
import { ArrowLeft, Check, LogOut, Trash2, X } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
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
  return new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(date)
}

export function BookingManager() {
  const supabase = useMemo(() => createSupabaseBrowserClient(), [])
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [reservations, setReservations] = useState<Reservation[]>([])
  const [message, setMessage] = useState("")
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState("")
  const [authenticated, setAuthenticated] = useState(false)

  const load = useCallback(async () => {
    if (!supabase) { setMessage("Supabase belum dikonfigurasi."); setLoading(false); return }
    const { data: userData } = await supabase.auth.getUser()
    if (!userData.user) { setAuthenticated(false); setLoading(false); return }
    const { data: admin, error: adminError } = await supabase.from("schedule_admins").select("user_id").eq("user_id", userData.user.id).maybeSingle()
    if (adminError || !admin) { setMessage(adminError?.message ?? "Akun ini belum terdaftar sebagai admin."); setLoading(false); return }
    setAuthenticated(true)
    const { data, error } = await supabase.from("tour_reservations")
      .select("id,reservation_code,tour_id,tour_name,booking_type,travel_date,trip_days,time_slot,party_size,customer_name,phone,email,status,created_at")
      .order("created_at", { ascending: false }).limit(100)
    if (error) setMessage(`Tidak dapat memuat pesanan. ${error.message}`)
    else { setReservations((data ?? []) as Reservation[]); setMessage("") }
    setLoading(false)
  }, [supabase])

  useEffect(() => { void load() }, [load])

  const signIn = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!supabase) return
    setLoading(true)
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) { setMessage(error.message); setLoading(false); return }
    setMessage("")
    await load()
  }

  const setStatus = async (reservation: Reservation, status: "approved" | "rejected" | "completed") => {
    if (!supabase) return
    setBusyId(reservation.id)
    const { error } = await supabase.from("tour_reservations").update({ status }).eq("id", reservation.id).eq("status", reservation.status)
    setBusyId("")
    if (error) setMessage(`Status pesanan gagal diperbarui. ${error.message}`)
    else await load()
  }

  const deleteReservation = async (reservation: Reservation) => {
    if (!supabase || !window.confirm(`Hapus pesanan ${reservation.reservation_code}? Tindakan ini tidak dapat dibatalkan.`)) return
    setBusyId(reservation.id)
    const { error } = await supabase.from("tour_reservations").delete().eq("id", reservation.id)
    setBusyId("")
    if (error) setMessage(`Pesanan gagal dihapus. ${error.message}`)
    else await load()
  }

  return (
    <main className="mx-auto min-h-screen max-w-5xl space-y-6 px-4 py-10 sm:px-6">
      <header className="flex items-center justify-between gap-3">
        <div className="space-y-2">
          <Button asChild variant="outline" size="sm"><Link href="/admin/tour-packages"><ArrowLeft className="mr-2 h-4 w-4" />Kembali ke Halaman Admin</Link></Button>
          <p className="text-sm text-muted-foreground">Dolan Bareng Kang Pir</p>
          <h1 className="text-3xl font-bold">Persetujuan Pesanan</h1>
        </div>
        {authenticated ? <Button variant="outline" onClick={async () => { await supabase?.auth.signOut(); setAuthenticated(false) }}><LogOut className="mr-2 h-4 w-4" />Keluar</Button> : null}
      </header>
      {message ? <p role="status" className="rounded-lg border p-3 text-sm">{message}</p> : null}
      {!authenticated && !loading ? <Card className="mx-auto max-w-md"><CardHeader><CardTitle>Masuk sebagai admin</CardTitle></CardHeader><CardContent><form className="space-y-4" onSubmit={signIn}>
        <div className="space-y-2"><Label htmlFor="booking-admin-email">Email</Label><Input id="booking-admin-email" type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} /></div>
        <div className="space-y-2"><Label htmlFor="booking-admin-password">Kata sandi</Label><Input id="booking-admin-password" type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} /></div>
        <Button type="submit" className="w-full" disabled={loading}>Masuk</Button>
      </form></CardContent></Card> : null}
      {loading ? <Card><CardContent className="py-8 text-center">Memuat pesanan…</CardContent></Card> : null}
      {authenticated && !loading ? <section className="space-y-4">
        {reservations.length === 0 ? <Card><CardContent className="py-8 text-center text-muted-foreground">Belum ada pesanan.</CardContent></Card> : null}
        {reservations.map((reservation) => <Card key={reservation.id}>
          <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3">
            <div><CardTitle className="text-lg">{reservation.tour_name}</CardTitle><p className="text-sm text-muted-foreground">Kode {reservation.reservation_code} · {reservation.status === "pending" ? "Menunggu" : reservation.status === "approved" ? "Disetujui" : reservation.status === "completed" ? "Selesai" : "Ditolak"}</p></div>
            <div className="flex flex-wrap gap-2">
              {reservation.status === "pending" ? <><Button disabled={busyId === reservation.id} onClick={() => void setStatus(reservation, "approved")}><Check className="mr-1 h-4 w-4" />Setujui</Button><Button variant="outline" disabled={busyId === reservation.id} onClick={() => void setStatus(reservation, "rejected")}><X className="mr-1 h-4 w-4" />Tolak</Button></> : null}
              {reservation.status === "approved" ? <Button variant="outline" disabled={busyId === reservation.id} onClick={() => void setStatus(reservation, "completed")}><Check className="mr-1 h-4 w-4" />Selesai dijalankan</Button> : null}
              <Button variant="destructive" disabled={busyId === reservation.id} onClick={() => void deleteReservation(reservation)}><Trash2 className="mr-1 h-4 w-4" />Hapus pesanan</Button>
            </div>
          </CardHeader>
          <CardContent className="grid gap-2 text-sm sm:grid-cols-2">
            <p>Tanggal: {reservation.travel_date}{reservation.trip_days > 1 ? ` – ${getLastTripDate(reservation.travel_date, reservation.trip_days)} (${reservation.trip_days} hari)` : ""}</p>
            <p>Waktu: {reservation.time_slot} · {reservation.party_size} peserta · {reservation.booking_type === "package" ? "Paket" : "Individu"}</p>
            <p>Nama: {reservation.customer_name}</p><p>WhatsApp: {reservation.phone}</p>
            {reservation.email ? <p>Email: {reservation.email}</p> : null}
          </CardContent>
        </Card>)}
      </section> : null}
    </main>
  )
}
