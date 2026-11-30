"use client"

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react"

export function ScrollEffects() {
  useEffect(() => {
    const revealItems = document.querySelectorAll<HTMLElement>("[data-reveal]")
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (reducedMotion || !("IntersectionObserver" in window)) {
      revealItems.forEach((item) => item.classList.add("is-visible"))
      return
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible")
          observer.unobserve(entry.target)
        }
      })
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" })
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
          item.style.setProperty("--parallax-offset", `${(window.innerHeight / 2 - (bounds.top + bounds.height / 2)) * 0.12}px`)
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

export function FadeInOnScroll({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const element = ref.current
    if (!element) return
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (reducedMotion || !("IntersectionObserver" in window)) {
      setVisible(true)
      return
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setVisible(true)
        observer.unobserve(entry.target)
      }
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  return <div ref={ref} className={`${className} transition-[opacity,transform] duration-700 ease-out ${visible ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"}`} style={{ transitionDelay: `${delay}ms` }}>{children}</div>
}

export function ParallaxHero() {
  const [offset, setOffset] = useState(0)

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    let frame = 0
    const update = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => setOffset(Math.min(window.scrollY * 0.22, 110)))
    }
    update()
    window.addEventListener("scroll", update, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", update)
    }
  }, [])

  const style = { transform: `translate3d(0, ${offset}px, 0)` } as CSSProperties
  return <div className="absolute inset-0 overflow-hidden" aria-hidden="true"><div className="absolute -inset-y-24 inset-x-0 bg-[url('/ijen.jpg')] bg-cover bg-center opacity-25" style={style} /></div>
}
