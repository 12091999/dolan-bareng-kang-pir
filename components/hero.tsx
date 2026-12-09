import Image from "next/image"
import { Button } from "@/components/ui/button"
import { ArrowRight } from "lucide-react"

export function Hero() {
  return (
    <section className="relative flex min-h-svh items-center justify-center overflow-hidden bg-slate-950">
      {/* Background Image */}
      <div className="absolute inset-0 z-0">
        <Image
          src="https://res.cloudinary.com/dakazrysy/image/upload/v1796728916/tours/ijen.jpg"
          alt="Turquoise waters and tropical coast of Banyuwangi"
          fill
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-linear-to-r from-slate-950/75 via-teal-950/35 to-orange-950/30" />
        <div className="absolute inset-0 bg-linear-to-t from-slate-950/70 via-transparent to-slate-950/20" />
      </div>

      {/* Content */}
      <div className="relative z-10 mx-auto max-w-5xl px-4 py-20 text-center text-white sm:px-6 sm:py-28 lg:px-8 lg:py-32">
        <div className="space-y-8">
          <h1 className="text-4xl font-light tracking-tight text-balance sm:text-6xl md:text-7xl lg:text-8xl">
            <span className="drop-shadow-lg">Discover Your Next</span>
            <span className="mt-2 block font-semibold text-amber-300 drop-shadow-lg">
              Adventure
            </span>
          </h1>

          <p className="mx-auto max-w-2xl text-lg leading-relaxed text-balance text-white/90 drop-shadow md:text-xl">
            Explore breathtaking destinations around the world with curated travel experiences
            designed for the modern explorer
          </p>

          <div className="flex flex-col items-center justify-center gap-4 pt-8 sm:flex-row">
            <Button
              size="lg"
              className="group h-14 rounded-full bg-orange-500 px-8 text-base text-white shadow-lg shadow-orange-950/30 hover:bg-orange-400"
            >
              Explore Destinations
              <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="h-14 rounded-full border-2 border-white/80 bg-white/10 px-8 text-base text-white backdrop-blur-sm hover:bg-white/20 hover:text-white"
            >
              View Packages
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="mx-auto mt-14 grid max-w-3xl grid-cols-3 gap-3 border-t border-white/30 pt-8 text-white sm:mt-20 sm:gap-8 sm:pt-12 md:gap-16">
          <div className="space-y-2">
            <div className="text-2xl font-light sm:text-4xl md:text-5xl">15+</div>
            <div className="text-xs text-white/75 sm:text-sm">Destinations</div>
          </div>
          <div className="space-y-2">
            <div className="text-2xl font-light sm:text-4xl md:text-5xl">50K+</div>
            <div className="text-xs text-white/75 sm:text-sm">Happy Travelers</div>
          </div>
          <div className="space-y-2">
            <div className="text-2xl font-light sm:text-4xl md:text-5xl">5.5</div>
            <div className="text-xs text-white/75 sm:text-sm">Average Rating</div>
          </div>
        </div>
      </div>
    </section>
  )
}
