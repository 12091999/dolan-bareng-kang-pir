import Image from "next/image"
import Link from "next/link"
import { Card } from "@/components/ui/card"
import { Calendar, Users, Star } from "lucide-react"
import { formatPrice } from "@/lib/currency"
import { getWhatsAppUrl } from "@/lib/whatsapp"

const packages = [
  {
    title: "Ngalor Package",
    duration: "4 Days",
    groupSize: "1-5 People",
    rating: "4.9",
    reviews: "234",
    image: "https://res.cloudinary.com/dakazrysy/image/upload/v1796728919/tours/bangsring.jpg",
    highlights: ["Grand Watu Dodol", "Ayam Pedas", "Wongsorejo"],
    price: 1500000,
  },
  {
    title: "Ngulon Package",
    duration: "5 Days",
    groupSize: "1-5 People",
    rating: "4.8",
    reviews: "189",
    image: "https://res.cloudinary.com/dakazrysy/image/upload/v1796728916/tours/ijen.jpg",
    highlights: ["Ijen skylight", "Bobocabin"],
    price: 1500000,
  },
  {
    title: "Ngidul Package",
    duration: "6 Days",
    groupSize: "1-5 People",
    rating: "5.0",
    reviews: "156",
    image: "https://res.cloudinary.com/dakazrysy/image/upload/v1796728918/tours/djawatan.jpg",
    highlights: ["Warung Mbok Sul (WSL)", "Kohay Coffee", "Ngorongoro", "Amboseli"],
    price: 1500000,
  },
]

export async function PopularPackages() {
  const twoPersonPerGuest = await formatPrice(1500000, "IDR", "en")
  const twoPersonTotal = await formatPrice(3000000, "IDR", "en")
  const fourPersonPerGuest = await formatPrice(1200000, "IDR", "en")
  const fourPersonTotal = await formatPrice(4800000, "IDR", "en")
  return (
    <section id="packages" className="bg-background py-14 sm:py-20 lg:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mb-10 max-w-3xl sm:mb-14 lg:mb-20">
          <h2 className="mb-4 text-3xl font-light tracking-tight text-balance sm:mb-6 sm:text-4xl md:text-6xl">
            Popular <span className="font-semibold">Packages</span>
          </h2>
          <p className="text-muted-foreground text-lg leading-relaxed text-balance">
            Carefully curated travel packages that combine the best destinations and experiences
          </p>
        </div>

        {/* Packages Grid */}
        <div className="grid gap-5 md:grid-cols-2 md:gap-6 lg:gap-8 2xl:grid-cols-3">
          {packages.map((pkg, index) => (
            <Card
              key={index}
              className="group relative overflow-hidden border-0 transition-all duration-500 hover:-translate-y-1 hover:shadow-2xl"
            >
              <Link
                href="/en/explore#tour-packages"
                aria-label={`View ${pkg.title} itinerary`}
                className="focus-visible:ring-primary absolute inset-0 z-10 rounded-xl focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset"
              />
              {/* Image */}
              <div className="relative h-52 overflow-hidden sm:h-64">
                <Image
                  src={pkg.image}
                  alt={pkg.title}
                  fill
                  className="object-cover transition-transform duration-700 group-hover:scale-110"
                  sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
                />
                <div className="absolute inset-0 bg-linear-to-t from-black/60 via-black/0 to-black/0" />

                {/* Rating Badge */}
                <div className="absolute top-4 right-4 flex items-center gap-1 rounded-full bg-white/95 px-3 py-1.5 backdrop-blur-sm">
                  <Star className="fill-primary text-primary h-3.5 w-3.5" />
                  <span className="text-xs font-semibold">{pkg.rating}</span>
                  <span className="text-muted-foreground text-xs">({pkg.reviews})</span>
                </div>
              </div>

              {/* Content */}
              <div className="space-y-5 p-4 sm:space-y-6 sm:p-6">
                <div>
                  <h3 className="mb-4 text-2xl font-semibold">{pkg.title}</h3>

                  {/* Meta Info */}
                  <div className="text-muted-foreground mb-4 flex items-center gap-4 text-sm">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="h-4 w-4" />
                      <span>{pkg.duration}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Users className="h-4 w-4" />
                      <span>{pkg.groupSize}</span>
                    </div>
                  </div>

                  {/* Highlights */}
                  <div className="flex flex-wrap gap-2">
                    {pkg.highlights.map((highlight, i) => (
                      <span key={i} className="bg-muted rounded-full px-3 py-1 text-xs">
                        {highlight}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Price & CTA */}
                <div className="border-border flex flex-col items-stretch justify-between gap-4 border-t pt-5 sm:flex-row sm:items-center sm:pt-6">
                  <div>
                    <div className="text-muted-foreground mb-1 text-xs">Group price</div>
                    <div className="text-primary text-sm font-semibold">
                      2 people: {twoPersonPerGuest.formatted}/person ({twoPersonTotal.formatted}{" "}
                      total)
                    </div>
                    <div className="text-primary text-sm font-semibold">
                      4 people: {fourPersonPerGuest.formatted}/person ({fourPersonTotal.formatted}{" "}
                      total)
                    </div>
                  </div>
                  <Link
                    href={getWhatsAppUrl(
                      `Hi Tour Guide, I am interested in the ${pkg.title}. Please send me the package details and availability.`
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="bg-primary text-primary-foreground relative z-20 inline-flex rounded-full px-4 py-2 text-sm font-medium"
                  >
                    Book via WhatsApp
                  </Link>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
