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

export function WelcomeDialog() {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setOpen(true), 600)
    return () => clearTimeout(timer)
  }, [])

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-sm text-center sm:max-w-md">
        <DialogHeader className="items-center gap-2">
          <div className="text-4xl">🌿</div>
          <DialogTitle className="text-xl font-semibold sm:text-2xl">
            Terima kasih sudah mengunjungi kami!
          </DialogTitle>
          <DialogDescription className="text-muted-foreground text-sm leading-relaxed sm:text-base">
            Kami sedang mempersiapkan sesuatu yang spesial untuk kamu.
            <br />
            <span className="text-foreground mt-2 block font-medium">
              Stay Tuned After Ied 🎉
            </span>
          </DialogDescription>
        </DialogHeader>
        <Button className="mt-2 w-full rounded-full" onClick={() => setOpen(false)}>
          Siap, nantikan!
        </Button>
      </DialogContent>
    </Dialog>
  )
}
