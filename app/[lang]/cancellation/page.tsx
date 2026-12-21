import { notFound } from "next/navigation"
import type { Metadata } from "next"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { PolicyPage, policyMetadata } from "@/components/policy-page"
import { getDictionary, isSupportedLanguage } from "../dictionaries"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>
}): Promise<Metadata> {
  const { lang } = await params
  if (!isSupportedLanguage(lang)) notFound()
  return policyMetadata(lang, "cancellation")
}

export default async function CancellationPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params
  if (!isSupportedLanguage(lang)) notFound()
  const dict = await getDictionary(lang)
  return (
    <div className="bg-background min-h-screen">
      <Header dict={dict} lang={lang} />
      <PolicyPage kind="cancellation" lang={lang} />
      <Footer dict={dict} lang={lang} />
    </div>
  )
}
