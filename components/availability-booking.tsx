"use client"

import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react"
import { CalendarDays, CheckCircle2, Clock3, Users } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { createSupabaseBrowserClient } from "@/lib/supabase/client"

type Slot = { slot_label: string; slots_remaining: number }

function formatTravelDate(value: string, isId: boolean) {
  const [year, month, day] = value.split("-").map(Number)
  const date = new Date(Date.UTC(year, month - 1, day, 12))
  return new Intl.DateTimeFormat(isId ? "id-ID" : "en-US", {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(date)
}

export function AvailabilityBooking({
  tourId,
  tourName,
  bookingType = "individual",
  tripDays = 1,
  reservedTours = [],
  lang = "id",
  children,
}: {
  tourId: string
  tourName: string
  bookingType?: "individual" | "package"
  tripDays?: number
  reservedTours?: string[]
  lang?: string
  children: ReactNode
}) {
  const isId = lang === "id"
  const isPackage = bookingType === "package"
  const [open, setOpen] = useState(false)
  const [date, setDate] = useState("")
  const [time, setTime] = useState("")
  const [slots, setSlots] = useState<Slot[]>([])
  const [partySize, setPartySize] = useState(isPackage ? 4 : 1)
  const [name, setName] = useState("")
  const [phone, setPhone] = useState("")
  const [email, setEmail] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [dateBooked, setDateBooked] = useState(false)
  const [confirmation, setConfirmation] = useState("")
  const supabase = useMemo(() => createSupabaseBrowserClient(), [])
  const price = isPackage ? 550000 : 300000
  const money = new Intl.NumberFormat(isId ? "id-ID" : "en-US", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  })
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(new Date())

  useEffect(() => {
    if (!open || !date || !supabase) return
    let active = true
    setError("")
    setTime("")
    setDateBooked(false)
    const fetchSlots = async () => {
      const { data, error: rpcError } = await supabase.rpc("get_tour_slots", {
        p_tour_id: tourId,
        p_booking_type: bookingType,
        p_date: date,
      })
      if (!active) return
      if (rpcError) {
        setSlots([])
        setError(
          isId
            ? "Jadwal belum tersedia. Silakan hubungi kami untuk konfirmasi."
            : "Availability is unavailable. Please contact us to confirm."
        )
        return
      }
      const minimumPartySize = isPackage ? 4 : partySize
      const available = ((data ?? []) as Slot[]).filter(
        (slot) => Number(slot.slots_remaining) >= minimumPartySize
      )
      setSlots(available)
      setDateBooked(available.length === 0)
    }
    void fetchSlots()
    const interval = window.setInterval(() => void fetchSlots(), 20000)
    const onFocus = () => void fetchSlots()
    window.addEventListener("focus", onFocus)
    return () => {
      active = false
      window.clearInterval(interval)
      window.removeEventListener("focus", onFocus)
    }
  }, [open, date, partySize, supabase, tourId, bookingType, isId, isPackage])

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError("")
    if (!supabase) {
      setError(
        isId ? "Layanan pemesanan belum dikonfigurasi." : "Booking service is not configured."
      )
      return
    }
    setLoading(true)
    const { data, error: rpcError } = await supabase.rpc("create_tour_reservation", {
      p_tour_id: tourId,
      p_tour_name: tourName,
      p_booking_type: bookingType,
      p_date: date,
      p_time_slot: time,
      p_party_size: partySize,
      p_customer_name: name.trim(),
      p_phone: phone.trim(),
      p_email: email.trim() || null,
      p_trip_days: tripDays,
      p_reserved_tours: reservedTours,
    })
    setLoading(false)
    if (rpcError) {
      const dateBecameUnavailable =
        rpcError.message.includes("SLOT_FULL") || rpcError.message.includes("DATE_BLOCKED")
      setDateBooked(dateBecameUnavailable)
      setError(
        dateBecameUnavailable
          ? ""
          : rpcError.message.includes("INVALID_PARTY_SIZE")
            ? isId
              ? "Jumlah peserta maksimal 4 orang per slot."
              : "A maximum of 4 guests can book each slot."
            : isId
              ? "Reservasi gagal disimpan. Silakan coba lagi."
              : "Could not save the reservation. Please try again."
      )
      const { data: refreshed } = await supabase.rpc("get_tour_slots", {
        p_tour_id: tourId,
        p_booking_type: bookingType,
        p_date: date,
      })
      const minimumPartySize = isPackage ? 4 : partySize
      setSlots(
        ((refreshed ?? []) as Slot[]).filter(
          (slot) => Number(slot.slots_remaining) >= minimumPartySize
        )
      )
      setTime("")
      return
    }
    const record = Array.isArray(data) ? data[0] : data
    setConfirmation(String(record?.reservation_code ?? ""))
    const { data: refreshed } = await supabase.rpc("get_tour_slots", {
      p_tour_id: tourId,
      p_booking_type: bookingType,
      p_date: date,
    })
    const minimumPartySize = isPackage ? 4 : partySize
    setSlots(
      ((refreshed ?? []) as Slot[]).filter(
        (slot) => Number(slot.slots_remaining) >= minimumPartySize
      )
    )
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        setOpen(value)
        if (!value) {
          setConfirmation("")
          setError("")
        }
      }}
    >
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-h-[calc(100dvh-1rem)] overflow-y-auto p-4 sm:max-h-[90dvh] sm:max-w-lg sm:p-6">
        <DialogHeader>
          <DialogTitle>
            {confirmation
              ? isId
                ? "Reservasi tercatat"
                : "Reservation received"
              : isId
                ? "Pilih tanggal & waktu"
                : "Choose date & time"}
          </DialogTitle>
          <DialogDescription>
            {tourName} ·{" "}
            {isPackage
              ? isId
                ? "Paket wisata"
                : "Tour package"
              : isId
                ? "Wisata perorangan"
                : "Individual tour"}
          </DialogDescription>
        </DialogHeader>

        {confirmation ? (
          <div className="space-y-3 rounded-xl bg-emerald-50 p-5 text-emerald-950 dark:bg-emerald-950/30 dark:text-emerald-100">
            <CheckCircle2 className="h-8 w-8 text-emerald-600" />
            <p className="font-semibold">
              {isId
                ? "Permintaan pesanan tercatat dan menunggu persetujuan admin."
                : "Your booking request is received and waiting for admin approval."}
            </p>
            <p className="text-sm">
              {isId ? "Kode reservasi" : "Reservation code"}: <strong>{confirmation}</strong>
            </p>
            <p className="text-sm">
              {date} · {time} · {partySize} {isId ? "orang" : "guests"} ·{" "}
              {money.format(price * partySize)}
            </p>
            <p className="text-xs opacity-80">
              {isId
                ? "Tanggal akan diumumkan sebagai terbooking setelah admin menyetujui pesanan."
                : "Dates will be announced as booked after an admin approves the request."}
            </p>
          </div>
        ) : (
          <form className="space-y-4" onSubmit={submit}>
            <div className="space-y-2">
              <Label htmlFor={`booking-date-${tourId}`}>
                <CalendarDays className="h-4 w-4" />
                {isId ? "Tanggal perjalanan" : "Tour date"}
              </Label>
              <Input
                id={`booking-date-${tourId}`}
                type="date"
                min={today}
                required
                value={date}
                onChange={(event) => setDate(event.target.value)}
              />
            </div>

            {date && (
              <div className="space-y-2">
                <Label>
                  <Clock3 className="h-4 w-4" />
                  {isId ? "Waktu mulai · kuota orang tersisa" : "Start time · guest spots left"}
                </Label>
                {slots.length ? (
                  <div className="grid grid-cols-2 gap-2">
                    {slots.map((slot) => (
                      <button
                        key={slot.slot_label}
                        type="button"
                        onClick={() => setTime(slot.slot_label)}
                        className={`rounded-lg border p-3 text-left text-sm transition-colors ${time === slot.slot_label ? "border-primary bg-primary/10" : "hover:border-primary/50"}`}
                      >
                        <span className="block font-semibold">{slot.slot_label}</span>
                        <span className="text-muted-foreground text-xs">
                          {slot.slots_remaining} {isId ? "tersisa" : "remaining"}
                        </span>
                      </button>
                    ))}
                  </div>
                ) : !dateBooked ? (
                  <p className="text-muted-foreground text-sm">
                    {error || (isId ? "Memuat jadwal…" : "Loading availability…")}
                  </p>
                ) : null}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor={`booking-party-${tourId}`}>
                <Users className="h-4 w-4" />
                {isId ? "Jumlah orang" : "Number of people"}
              </Label>
              <Input
                id={`booking-party-${tourId}`}
                type="number"
                min={isPackage ? 4 : 1}
                max={4}
                required
                value={partySize}
                onChange={(event) => setPartySize(Number(event.target.value))}
              />
              <p className="text-muted-foreground text-xs">
                {isPackage
                  ? isId
                    ? "Paket untuk 4 orang · kuota maksimal 4 orang per slot"
                    : "Package for 4 guests · maximum 4 guests per slot"
                  : isId
                    ? "Maksimal 4 orang per slot · IDR 300.000/orang"
                    : "Maximum 4 guests per slot · IDR 300,000/person"}{" "}
                · Total: {money.format(price * partySize)}
              </p>
            </div>

            {dateBooked ? (
              <div
                role="alert"
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-300 bg-amber-50 px-3 py-3 text-sm text-amber-950 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-100"
              >
                <p>
                  {isId
                    ? `Tanggal ${formatTravelDate(date, isId)} sudah terpesan untuk ${partySize} orang. Mau ganti tanggal lain?`
                    : `${formatTravelDate(date, isId)} is already booked for ${partySize} people. Would you like to choose another date?`}
                </p>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setDate("")
                    setDateBooked(false)
                    setError("")
                  }}
                >
                  {isId ? "Ganti tanggal" : "Choose another date"}
                </Button>
              </div>
            ) : null}

            <div className="space-y-2">
              <Label htmlFor={`booking-name-${tourId}`}>
                {isId ? "Nama lengkap" : "Full name"}
              </Label>
              <Input
                id={`booking-name-${tourId}`}
                autoComplete="name"
                required
                value={name}
                onChange={(event) => setName(event.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor={`booking-phone-${tourId}`}>
                {isId ? "Nomor WhatsApp" : "WhatsApp number"}
              </Label>
              <Input
                id={`booking-phone-${tourId}`}
                type="tel"
                autoComplete="tel"
                required
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor={`booking-email-${tourId}`}>
                Email ({isId ? "opsional" : "optional"})
              </Label>
              <Input
                id={`booking-email-${tourId}`}
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </div>
            {error && (
              <p role="alert" className="text-destructive text-sm">
                {error}
              </p>
            )}
            <Button
              type="submit"
              className="w-full"
              disabled={
                loading ||
                !date ||
                !time ||
                !slots.some((slot) => slot.slot_label === time && slot.slots_remaining >= partySize)
              }
            >
              {loading
                ? isId
                  ? "Menyimpan…"
                  : "Saving…"
                : isId
                  ? "Amankan slot"
                  : "Reserve this slot"}
            </Button>
            <p className="text-muted-foreground text-xs">
              {isId
                ? "Permintaan yang menunggu persetujuan menahan kapasitas. Notifikasi terbooking muncul setelah admin menyetujui."
                : "Pending requests hold capacity. The booked notice appears after admin approval."}
            </p>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}
