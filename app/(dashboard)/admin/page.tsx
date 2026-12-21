"use client"

import Link from "next/link"
import { useEffect, useMemo, useState } from "react"
import { CalendarCheck, Map, Mountain } from "lucide-react"
import { createSupabaseBrowserClient } from "@/lib/supabase/client"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

type Stats = {
  tours: number
  pending: number
  approved: number
  total: number
}

export default function AdminDashboardPage() {
  const supabase = useMemo(() => createSupabaseBrowserClient(), [])
  const [stats, setStats] = useState<Stats | null>(null)

  useEffect(() => {
    if (!supabase) return
    let active = true
    void (async () => {
      const [{ count: tours }, { count: pending }, { count: approved }, { count: total }] =
        await Promise.all([
          supabase.from("tours").select("id", { count: "exact", head: true }),
          supabase
            .from("tour_reservations")
            .select("id", { count: "exact", head: true })
            .eq("status", "pending"),
          supabase
            .from("tour_reservations")
            .select("id", { count: "exact", head: true })
            .eq("status", "approved"),
          supabase.from("tour_reservations").select("id", { count: "exact", head: true }),
        ])
      if (active)
        setStats({
          tours: tours ?? 0,
          pending: pending ?? 0,
          approved: approved ?? 0,
          total: total ?? 0,
        })
    })()
    return () => {
      active = false
    }
  }, [supabase])

  const statCards = [
    { label: "Total Tour", value: stats?.tours, color: "text-primary" },
    { label: "Pesanan Masuk", value: stats?.total, color: "text-foreground" },
    { label: "Menunggu Persetujuan", value: stats?.pending, color: "text-amber-600" },
    { label: "Disetujui", value: stats?.approved, color: "text-green-600" },
  ]

  const quickLinks = [
    {
      href: "/admin/tours",
      label: "Kelola Tour",
      icon: Mountain,
      desc: "Edit data, deskripsi, dan gambar tour",
    },
    {
      href: "/admin/tour-packages",
      label: "Jadwal & Harga",
      icon: Map,
      desc: "Atur jadwal perjalanan dan harga paket",
    },
    {
      href: "/admin/bookings",
      label: "Persetujuan Pesanan",
      icon: CalendarCheck,
      desc: "Setujui, tolak, atau selesaikan pesanan",
    },
  ]

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold sm:text-3xl">Dashboard</h1>
        <p className="text-muted-foreground mt-1 text-sm">Dolan Bareng Kang Pir · Admin Panel</p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map(({ label, value, color }) => (
          <Card key={label}>
            <CardHeader className="pb-2">
              <CardTitle className="text-muted-foreground text-sm font-medium">{label}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className={`text-3xl font-bold ${color}`}>{value === undefined ? "—" : value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick links */}
      <div>
        <h2 className="text-muted-foreground mb-4 text-sm font-semibold tracking-widest uppercase">
          Menu
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {quickLinks.map(({ href, label, icon: Icon, desc }) => (
            <Card key={href} className="transition-shadow hover:shadow-md">
              <CardContent className="flex flex-col gap-4 p-5">
                <div className="bg-primary/10 flex h-10 w-10 items-center justify-center rounded-lg">
                  <Icon className="text-primary h-5 w-5" />
                </div>
                <div>
                  <p className="font-semibold">{label}</p>
                  <p className="text-muted-foreground mt-1 text-sm">{desc}</p>
                </div>
                <Button asChild variant="outline" size="sm" className="mt-auto w-full">
                  <Link href={href}>Buka</Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
