"use client"

import { useState, type FormEvent } from "react"
import { MessageCircle } from "lucide-react"
import { getWhatsAppUrl } from "@/lib/whatsapp"

type Copy = {
  name: string
  email: string
  category: string
  categories: readonly string[]
  message: string
  send: string
  note: string
  required: string
}

export function FeedbackForm({ lang, text }: { lang: string; text: Copy }) {
  const [error, setError] = useState("")

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const message = String(data.get("message") ?? "").trim()
    if (!message) {
      setError(text.required)
      return
    }

    const category = String(data.get("category") ?? "")
    const name = String(data.get("name") ?? "").trim()
    const email = String(data.get("email") ?? "").trim()
    const body =
      lang === "id"
        ? [
            "Masukan untuk Tour Guide",
            `Kategori: ${category}`,
            `Nama: ${name || "Tidak dicantumkan"}`,
            `Email: ${email || "Tidak dicantumkan"}`,
            `Pesan: ${message}`,
          ].join("\n")
        : [
            "Feedback for Tour Guide",
            `Category: ${category}`,
            `Name: ${name || "Not provided"}`,
            `Email: ${email || "Not provided"}`,
            `Message: ${message}`,
          ].join("\n")

    window.open(getWhatsAppUrl(body), "_blank", "noopener,noreferrer")
    event.currentTarget.reset()
    setError("")
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-card space-y-5 rounded-2xl border p-6 shadow-sm md:p-8"
    >
      <div>
        <label htmlFor="feedback-name" className="mb-2 block text-sm font-medium">
          {text.name}
        </label>
        <input
          id="feedback-name"
          name="name"
          autoComplete="name"
          className="bg-background focus:ring-primary w-full rounded-lg border px-4 py-3 outline-none focus:ring-2"
        />
      </div>
      <div>
        <label htmlFor="feedback-email" className="mb-2 block text-sm font-medium">
          {text.email}
        </label>
        <input
          id="feedback-email"
          name="email"
          type="email"
          autoComplete="email"
          className="bg-background focus:ring-primary w-full rounded-lg border px-4 py-3 outline-none focus:ring-2"
        />
      </div>
      <div>
        <label htmlFor="feedback-category" className="mb-2 block text-sm font-medium">
          {text.category}
        </label>
        <select
          id="feedback-category"
          name="category"
          className="bg-background focus:ring-primary w-full rounded-lg border px-4 py-3 outline-none focus:ring-2"
        >
          {text.categories.map((category) => (
            <option key={category}>{category}</option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="feedback-message" className="mb-2 block text-sm font-medium">
          {text.message} *
        </label>
        <textarea
          id="feedback-message"
          name="message"
          required
          rows={5}
          className="bg-background focus:ring-primary w-full resize-y rounded-lg border px-4 py-3 outline-none focus:ring-2"
        />
      </div>
      {error && (
        <p role="alert" className="text-destructive text-sm">
          {error}
        </p>
      )}
      <button
        type="submit"
        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-green-600 px-5 py-3 font-semibold text-white transition-colors hover:bg-green-700"
      >
        <MessageCircle className="h-5 w-5" />
        {text.send}
      </button>
      <p className="text-muted-foreground text-sm">{text.note}</p>
    </form>
  )
}
