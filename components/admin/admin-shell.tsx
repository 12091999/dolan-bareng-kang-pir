"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useState } from "react"
import {
  CalendarCheck,
  LayoutDashboard,
  LogOut,
  Map,
  MapPin,
  Menu,
  Mountain,
  X,
} from "lucide-react"
import { createSupabaseBrowserClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const navItems = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/tours", label: "Kelola Tour", icon: Mountain },
  { href: "/admin/extra-destinations", label: "Extra Destinations", icon: MapPin },
  { href: "/admin/tour-packages", label: "Jadwal & Harga", icon: Map },
  { href: "/admin/bookings", label: "Persetujuan Pesan", icon: CalendarCheck },
]

function SidebarContent({
  pathname,
  onClose,
  onLogout,
}: {
  pathname: string
  onClose?: () => void
  onLogout: () => void
}) {
  return (
    <div className="flex h-full flex-col">
      {/* Brand */}
      <div className="flex items-center justify-between border-b px-5 py-4">
        <div>
          <p className="text-muted-foreground text-xs font-medium tracking-widest uppercase">
            Admin Panel
          </p>
          <p className="mt-0.5 text-sm leading-tight font-semibold">Dolan Bareng Kang Pir</p>
        </div>
        {onClose && (
          <button onClick={onClose} className="hover:bg-muted rounded-md p-1 lg:hidden">
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 space-y-1 px-3 py-4">
        {navItems.map(({ href, label, icon: Icon }) => {
          const isActive = href === "/admin" ? pathname === "/admin" : pathname.startsWith(href)
          return (
            <Link
              key={href}
              href={href}
              onClick={onClose}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {label}
            </Link>
          )
        })}
      </nav>

      {/* Logout */}
      <div className="border-t px-3 py-3">
        <button
          onClick={onLogout}
          className="text-muted-foreground hover:bg-muted hover:text-foreground flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          Keluar
        </button>
      </div>
    </div>
  )
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const handleLogout = async () => {
    const supabase = createSupabaseBrowserClient()
    await supabase?.auth.signOut()
    router.push("/login")
  }

  const pageTitle =
    navItems.find((item) =>
      item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href)
    )?.label ?? "Admin"

  return (
    <div className="bg-muted/30 min-h-screen">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar — desktop fixed, mobile slide-in */}
      <aside
        className={cn(
          "bg-background fixed inset-y-0 left-0 z-50 w-60 shadow-lg transition-transform duration-200",
          sidebarOpen ? "translate-x-0" : "-translate-x-full",
          "lg:translate-x-0"
        )}
      >
        <SidebarContent
          pathname={pathname}
          onClose={() => setSidebarOpen(false)}
          onLogout={handleLogout}
        />
      </aside>

      {/* Main area */}
      <div className="lg:pl-60">
        {/* Top header (mobile) */}
        <header className="bg-background sticky top-0 z-30 flex h-14 items-center gap-3 border-b px-4 lg:hidden">
          <Button variant="ghost" size="icon" onClick={() => setSidebarOpen(true)}>
            <Menu className="h-5 w-5" />
          </Button>
          <span className="text-sm font-semibold">{pageTitle}</span>
        </header>

        {/* Page content */}
        <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">{children}</main>
      </div>
    </div>
  )
}
