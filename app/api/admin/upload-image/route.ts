import { NextRequest, NextResponse } from "next/server"
import sharp from "sharp"
import { v2 as cloudinary } from "cloudinary"
import { createSupabaseServerClient } from "@/lib/supabase/server"

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
})

export async function POST(request: NextRequest) {
  const supabase = await createSupabaseServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const formData = await request.formData()
  const file = formData.get("file") as File | null
  const folder = (formData.get("folder") as string | null) ?? "tours"
  const publicId = formData.get("public_id") as string | null

  if (!file) return NextResponse.json({ error: "No file provided" }, { status: 400 })

  const buffer = Buffer.from(await file.arrayBuffer())

  const webpBuffer = await sharp(buffer)
    .webp({ quality: 85 })
    .toBuffer()

  const uploadResult = await new Promise<{ secure_url: string; public_id: string }>(
    (resolve, reject) => {
      const uploadOptions: Record<string, unknown> = {
        folder,
        resource_type: "image",
        format: "webp",
        overwrite: true,
      }
      if (publicId) uploadOptions.public_id = publicId

      const stream = cloudinary.uploader.upload_stream(uploadOptions, (error, result) => {
        if (error || !result) return reject(error ?? new Error("Upload failed"))
        resolve({ secure_url: result.secure_url, public_id: result.public_id })
      })
      stream.end(webpBuffer)
    },
  )

  return NextResponse.json({ url: uploadResult.secure_url, public_id: uploadResult.public_id })
}
