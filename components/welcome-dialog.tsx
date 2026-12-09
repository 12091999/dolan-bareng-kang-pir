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

const copy = {
  en: {
    title: "Thank you for visiting us!",
    body: "We're preparing something special for you.",
    tuned: "Stay Tuned After Eid 🎉",
    cta: "Can't wait!",
  },
  id: {
    title: "Terima kasih sudah mengunjungi kami!",
    body: "Kami sedang mempersiapkan sesuatu yang spesial untuk kamu.",
    tuned: "Stay Tuned After Ied 🎉",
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
          <div className="text-4xl">🌿</div>
          <DialogTitle className="text-xl font-semibold sm:text-2xl">{t.title}</DialogTitle>
          <DialogDescription className="text-muted-foreground text-sm leading-relaxed sm:text-base">
            {t.body}
            <br />
            <span className="text-foreground mt-2 block font-medium">{t.tuned}</span>
          </DialogDescription>
        </DialogHeader>
        <Button className="mt-2 w-full rounded-full" onClick={() => setOpen(false)}>
          {t.cta}
        </Button>
      </DialogContent>
    </Dialog>
  )
}
