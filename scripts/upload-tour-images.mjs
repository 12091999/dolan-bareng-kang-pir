/**
 * Upload tour images from /public to Cloudinary.
 *
 * Usage:
 *   node scripts/upload-tour-images.mjs
 *
 * Required env vars (set in .env.local or export before running):
 *   CLOUDINARY_CLOUD_NAME
 *   CLOUDINARY_API_KEY
 *   CLOUDINARY_API_SECRET
 *
 * What it does:
 *   1. Uploads each image to Cloudinary under the "tours/" folder
 *   2. Prints the resulting URLs
 *   3. Prints ready-to-run SQL UPDATE statements to paste into Supabase SQL editor
 */

import { v2 as cloudinary } from "cloudinary"
import { readFileSync, existsSync } from "fs"
import { resolve, dirname } from "path"
import { fileURLToPath } from "url"

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = resolve(__dirname, "..")

// Load .env.local if present (simple parser, no dotenv dependency needed)
const envFile = resolve(root, ".env.local")
if (existsSync(envFile)) {
  const lines = readFileSync(envFile, "utf8").split("\n")
  for (const line of lines) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith("#")) continue
    const eq = trimmed.indexOf("=")
    if (eq === -1) continue
    const key = trimmed.slice(0, eq).trim()
    const val = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, "")
    if (!(key in process.env)) process.env[key] = val
  }
}

const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env

if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
  console.error("Missing Cloudinary env vars. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET.")
  process.exit(1)
}

cloudinary.config({
  cloud_name: CLOUDINARY_CLOUD_NAME,
  api_key: CLOUDINARY_API_KEY,
  api_secret: CLOUDINARY_API_SECRET,
  secure: true,
})

// Map: Cloudinary public_id → local filename stem (extension auto-detected)
const tourImages = [
  { publicId: "tours/ijen",         stem: "ijen" },
  { publicId: "tours/djawatan",     stem: "djawatan" },
  { publicId: "tours/bangsring",    stem: "bangsring-underwater" },
  { publicId: "tours/teluk-hijau",  stem: "teluk-hijau" },
  { publicId: "tours/tabuhan",      stem: "pulau-tabuhan" },
  { publicId: "tours/pulau-merah",  stem: "pulau-merah" },
]

// Extra destination images
const extraImages = [
  { publicId: "tours/baluran",         stem: "baluran" },
  { publicId: "tours/jagir-waterfall", stem: "jagir-waterfall" },
  { publicId: "tours/bangsring-beach", stem: "bangsring" },
]

const allImages = [...tourImages, ...extraImages]

function findLocalFile(stem) {
  for (const ext of ["webp", "jpg", "jpeg", "png"]) {
    const p = resolve(root, "public", `${stem}.${ext}`)
    if (existsSync(p)) return p
  }
  return null
}

async function uploadImage({ publicId, stem }) {
  const localPath = findLocalFile(stem)
  if (!localPath) {
    console.warn(`  SKIP ${stem} (no .webp/.jpg/.jpeg/.png found in /public)`)
    return null
  }
  try {
    const result = await cloudinary.uploader.upload(localPath, {
      public_id: publicId,
      overwrite: false,
      resource_type: "image",
      format: "webp",
      quality: "auto",
    })
    return result.secure_url
  } catch (err) {
    if (err?.http_code === 423) {
      // Already exists — build the URL manually
      const url = `https://res.cloudinary.com/${CLOUDINARY_CLOUD_NAME}/image/upload/${publicId}`
      console.warn(`  EXISTS ${publicId} → ${url}`)
      return url
    }
    console.error(`  ERROR uploading ${file}:`, err?.message ?? err)
    return null
  }
}

console.log("Uploading tour images to Cloudinary...\n")

const results = {}
for (const img of allImages) {
  process.stdout.write(`  Uploading ${img.stem} as ${img.publicId}... `)
  const url = await uploadImage(img)
  if (url) {
    results[img.publicId] = url
    console.log(`OK\n    → ${url}`)
  }
}

// Generate SQL UPDATE statements
const slugToPublicId = {
  ijen:          "tours/ijen",
  djawatan:      "tours/djawatan",
  bangsring:     "tours/bangsring",
  "teluk-hijau": "tours/teluk-hijau",
  tabuhan:       "tours/tabuhan",
  "pulau-merah": "tours/pulau-merah",
}

const extraSlugToPublicId = {
  "pulau-merah-extra": "tours/pulau-merah",
  baluran:             "tours/baluran",
  "alas-purwo":        null,
  "jagir-waterfall":   "tours/jagir-waterfall",
  "teluk-hijau-extra": "tours/teluk-hijau",
}

console.log("\n\n=== SQL UPDATE statements (paste into Supabase SQL editor) ===\n")

for (const [slug, publicId] of Object.entries(slugToPublicId)) {
  const url = results[publicId]
  if (url) {
    console.log(`UPDATE tours SET image_url = '${url}' WHERE slug = '${slug}';`)
  }
}

console.log()
for (const [slug, publicId] of Object.entries(extraSlugToPublicId)) {
  if (!publicId) continue
  const url = results[publicId]
  if (url) {
    console.log(`UPDATE extra_destinations SET image_url = '${url}' WHERE slug = '${slug}';`)
  }
}

console.log("\n=== Done ===")
