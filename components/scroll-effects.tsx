"use client"

import { useEffect } from "react"

export function ScrollEffects() {
  useEffect(() => {
    const revealItems = document.querySelectorAll<HTMLElement>("[data-reveal]")
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches

    if (reducedMotion || !("IntersectionObserver" in window)) {
      revealItems.forEach((item) => item.classList.add("is-visible"))
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible")
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
    )

    revealItems.forEach((item) => observer.observe(item))

    const parallaxItems = document.querySelectorAll<HTMLElement>("[data-parallax]")
    let frame = 0
    const updateParallax = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        parallaxItems.forEach((item) => {
          const section = item.parentElement
          if (!section) return
          const bounds = section.getBoundingClientRect()
          const offset = (window.innerHeight / 2 - (bounds.top + bounds.height / 2)) * 0.12
          item.style.setProperty("--parallax-offset", `${offset}px`)
        })
      })
    }

    updateParallax()
    window.addEventListener("scroll", updateParallax, { passive: true })
    window.addEventListener("resize", updateParallax)

    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", updateParallax)
      window.removeEventListener("resize", updateParallax)
    }
  }, [])

  return null
}
