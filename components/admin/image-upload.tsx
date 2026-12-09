"use client"

import Image from "next/image"
import { useRef, useState } from "react"
import { Loader2, Upload, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"

interface ImageUploadProps {
  label?: string
  currentUrl: string | null
  folder?: string
  publicId?: string
  onUploaded: (url: string) => void
}

export function ImageUpload({
  label = "Gambar",
  currentUrl,
  folder = "tours",
  publicId,
  onUploaded,
}: ImageUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState("")

  async function handleFile(file: File) {
    setUploading(true)
    setError("")
    const form = new FormData()
    form.append("file", file)
    form.append("folder", folder)
    if (publicId) form.append("public_id", publicId)
    try {
      const res = await fetch("/api/admin/upload-image", { method: "POST", body: form })
      const json = (await res.json()) as { url?: string; error?: string }
      if (!res.ok || !json.url) {
        setError(json.error ?? "Upload gagal.")
        return
      }
      onUploaded(json.url)
    } catch {
      setError("Upload gagal. Coba lagi.")
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="space-y-2">
      {label && <Label>{label}</Label>}
      {currentUrl && (
        <div className="relative h-44 w-full overflow-hidden rounded-lg border">
          <Image src={currentUrl} alt="preview" fill className="object-cover" sizes="100vw" />
          <button
            type="button"
            onClick={() => onUploaded("")}
            className="absolute top-2 right-2 rounded-full bg-black/60 p-1 text-white hover:bg-black/80"
            aria-label="Hapus gambar"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0]
          if (file) void handleFile(file)
          e.target.value = ""
        }}
      />
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={uploading}
        onClick={() => fileInputRef.current?.click()}
        className="w-full"
      >
        {uploading ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <Upload className="mr-2 h-4 w-4" />
        )}
        {uploading ? "Mengupload…" : currentUrl ? "Ganti gambar" : "Upload gambar"}
      </Button>
      {error && <p className="text-destructive text-xs">{error}</p>}
      <p className="text-muted-foreground text-xs">
        Gambar akan dikonversi ke WebP dan disimpan di Cloudinary.
      </p>
    </div>
  )
}
