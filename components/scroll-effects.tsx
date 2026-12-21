"use client"

import { useRef, type ReactNode } from "react"
import Image from "next/image"
import { motion, useScroll, useTransform } from "framer-motion"

export function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode
  className?: string
  delay?: number
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{
        duration: 0.7,
        ease: [0.2, 0.7, 0.2, 1] as [number, number, number, number],
        delay,
      }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

// Backward compat alias used by partners/page.tsx (delay is in ms)
export function FadeInOnScroll({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode
  className?: string
  delay?: number
}) {
  return (
    <Reveal className={className} delay={delay / 1000}>
      {children}
    </Reveal>
  )
}

export function HeroParallaxImage({ src, alt }: { src: string; alt: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] })
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "20%"])

  return (
    <div ref={ref} className="absolute inset-0 overflow-hidden">
      <motion.div className="absolute inset-0 scale-110" style={{ y }}>
        <Image src={src} alt={alt} fill className="object-cover" priority />
      </motion.div>
    </div>
  )
}

// Decorative parallax background used in partners page hero
export function ParallaxHero() {
  const { scrollY } = useScroll()
  const y = useTransform(scrollY, [0, 500], [0, 110])

  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
      <motion.div
        className="absolute inset-x-0 -inset-y-24 bg-[url('https://res.cloudinary.com/dakazrysy/image/upload/v1796808441/tours/ijen.webp')] bg-cover bg-center opacity-25"
        style={{ y }}
      />
    </div>
  )
}
