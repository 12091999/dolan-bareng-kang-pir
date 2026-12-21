import type React from "react"
import type { Metadata } from "next"
import { GeistSans } from "geist/font/sans"
import { Poppins } from "next/font/google"
import "../globals.css"

const poppins = Poppins({
  subsets: ["latin"],
  variable: "--font-poppins",
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
})

export const metadata: Metadata = {
  robots: { index: false, follow: false },
}

export default function RootRedirectLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body className={`${GeistSans.className} ${poppins.variable} antialiased`}>{children}</body>
    </html>
  )
}
