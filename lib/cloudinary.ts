import "server-only"

const cloudName = process.env.CLOUDINARY_CLOUD_NAME

/**
 * Returns an optimized Cloudinary URL for the given public ID.
 * Falls back to the original path if Cloudinary is not configured.
 *
 * Usage:
 *   const url = cloudinaryUrl("tours/ijen", { width: 1200, quality: "auto" })
 */
export function cloudinaryUrl(
  publicId: string,
  options: {
    width?: number
    height?: number
    quality?: "auto" | number
    format?: "auto" | "webp" | "avif" | "jpg"
    crop?: "fill" | "fit" | "scale"
  } = {}
): string {
  if (!cloudName) return publicId

  const { width, height, quality = "auto", format = "auto", crop = "fill" } = options

  const transforms: string[] = [`q_${quality}`, `f_${format}`]
  if (crop) transforms.push(`c_${crop}`)
  if (width) transforms.push(`w_${width}`)
  if (height) transforms.push(`h_${height}`)

  return `https://res.cloudinary.com/${cloudName}/image/upload/${transforms.join(",")}/${publicId}`
}

const BROKEN_IMAGE_IDS = ["tours/baluran", "tours/alas-purwo", "tours/jagir-waterfall"]

export const FALLBACK_IMAGE =
  "https://res.cloudinary.com/dakazrysy/image/upload/v1796728916/tours/ijen.jpg"

function isBrokenCloudinaryImage(imageUrl: string): boolean {
  return BROKEN_IMAGE_IDS.some((id) => imageUrl.includes(`/${id}.`))
}

/**
 * Resolves a tour image URL — uses Cloudinary URL if it's a full https URL,
 * otherwise returns the path as-is (local /public asset).
 */
export function resolveTourImage(
  imageUrl: string | null | undefined,
  fallback = FALLBACK_IMAGE
): string {
  if (!imageUrl) return fallback
  if (isBrokenCloudinaryImage(imageUrl)) return fallback
  // Already a full URL (Cloudinary or external CDN) — use as-is
  if (imageUrl.startsWith("http")) return imageUrl
  // Local /public path
  return imageUrl
}
