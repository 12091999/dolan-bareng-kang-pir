"use client"

import { useEffect, useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Mountain, Sparkles } from "lucide-react"

const copy = {
  en: {
    title: "Thank you for visiting us!",
    body: "We're preparing something special for you.",
    tuned: "Stay Tuned After Eid",
    cta: "Can't wait!",
  },
  id: {
    title: "Terima kasih sudah mengunjungi kami!",
    body: "Kami sedang mempersiapkan sesuatu yang spesial untuk kamu.",
    tuned: "Stay Tuned After Ied",
    cta: "Siap, nantikan!",
  },
}

export function WelcomeDialog({ lang }: { lang: "en" | "id" }) {
  const [open, setOpen] = useState(false)
  const t = copy[lang] ?? copy.id

  useEffect(() => {
    const timer = setTimeout(() => setOpen(true), 600)
    return () => clearTimeout(timer)
  }, [])

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-sm text-center sm:max-w-md">
        <DialogHeader className="items-center gap-2">
          <div className="bg-primary/10 text-primary flex h-14 w-14 items-center justify-center rounded-full">
            <Mountain className="h-7 w-7" />
          </div>
          <DialogTitle className="text-center text-xl font-semibold sm:text-2xl">
            {t.title}
          </DialogTitle>
          <DialogDescription className="text-muted-foreground text-center text-sm leading-relaxed sm:text-base">
            {t.body}
            <br />
            <span className="text-foreground mt-2 inline-flex items-center justify-center gap-1.5 font-medium">
              <Sparkles className="h-4 w-4" />
              {t.tuned}
              <Sparkles className="h-4 w-4" />
            </span>
          </DialogDescription>
        </DialogHeader>
        <Button className="mt-2 w-full rounded-full" onClick={() => setOpen(false)}>
          {t.cta}
        </Button>
      </DialogContent>
    </Dialog>
  )
}
