"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Menu, X } from "lucide-react"

export function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20)
    }
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  return (
    <nav
      className={`fixed top-0 right-0 left-0 z-50 transition-all duration-300 ${
        isScrolled ? "border-border border-b bg-white/80 backdrop-blur-xl" : "bg-transparent"
      }`}
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="flex h-20 items-center justify-between">
          {/* Logo */}
          <div className="flex-shrink-0">
            <h1 className="text-2xl font-semibold tracking-tight">Tour Guide</h1>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden items-center gap-12 md:flex">
            <Link
              href="#destinations"
              className="text-foreground/70 hover:text-foreground text-sm font-medium transition-colors"
            >
              Destinations
            </Link>
            <Link
              href="#packages"
              className="text-foreground/70 hover:text-foreground text-sm font-medium transition-colors"
            >
              Packages
            </Link>
            <Link
              href="#about"
              className="text-foreground/70 hover:text-foreground text-sm font-medium transition-colors"
            >
              About
            </Link>
            <Link
              href="#contact"
              className="text-foreground/70 hover:text-foreground text-sm font-medium transition-colors"
            >
              Contact
            </Link>
          </div>

          {/* CTA Button */}
          <div className="hidden md:block">
            <Button className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-full px-6">
              Book Now
            </Button>
          </div>

          {/* Mobile Menu Button */}
          <button className="p-2 md:hidden" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="border-border border-t bg-white md:hidden">
          <div className="space-y-4 px-6 py-6">
            <Link
              href="#destinations"
              className="text-foreground/70 hover:text-foreground block text-base font-medium"
            >
              Destinations
            </Link>
            <Link
              href="#packages"
              className="text-foreground/70 hover:text-foreground block text-base font-medium"
            >
              Packages
            </Link>
            <Link
              href="#about"
              className="text-foreground/70 hover:text-foreground block text-base font-medium"
            >
              About
            </Link>
            <Link
              href="#contact"
              className="text-foreground/70 hover:text-foreground block text-base font-medium"
            >
              Contact
            </Link>
            <Button className="bg-primary text-primary-foreground hover:bg-primary/90 w-full rounded-full">
              Book Now
            </Button>
          </div>
        </div>
      )}
    </nav>
  )
}
