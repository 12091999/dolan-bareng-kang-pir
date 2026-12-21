import Link from "next/link"
import { lang } from "next/root-params"
import { getDictionary, isSupportedLanguage } from "./dictionaries"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"

export default async function NotFound() {
  const currentLangRaw = await lang()
  const currentLang = isSupportedLanguage(currentLangRaw) ? currentLangRaw : "en"
  const dict = await getDictionary(currentLang)
  const labels = dict.site.detail

  return (
    <div className="bg-background min-h-screen">
      <Header dict={dict} lang={currentLang} />
      <main className="container mx-auto px-4 py-20 text-center sm:px-6 sm:py-28 lg:py-32">
        <h1 className="mb-4 text-4xl font-bold">{labels.notFound}</h1>
        <p className="text-muted-foreground mb-8">{labels.notFoundDescription}</p>
        <Button asChild>
          <Link href={`/${currentLang}`}>{labels.backHome}</Link>
        </Button>
      </main>
      <Footer dict={dict} lang={currentLang} />
    </div>
  )
}
