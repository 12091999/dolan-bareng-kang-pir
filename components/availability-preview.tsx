"use client"

export function AvailabilityPreview({
  lang = "id",
}: {
  tourId: string
  bookingType?: "individual" | "package"
  lang?: string
}) {
  const isId = lang === "id"

  return (
    <div className="rounded-lg border border-emerald-200/80 bg-emerald-50/70 px-3 py-2 text-emerald-950 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-100">
      <p className="text-xs font-semibold">
        {isId
          ? "Ketersediaan diperiksa saat memilih tanggal."
          : "Availability is checked when you choose a date."}
      </p>
    </div>
  )
}
