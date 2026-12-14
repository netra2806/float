/** Keeps stored image payloads small enough for IndexedDB. */
const MAX_DIMENSION = 1600
const QUALITY = 0.85
const SKIP_DOWNSCALE_BYTES = 400_000

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error ?? new Error('Could not read file'))
    reader.readAsDataURL(file)
  })
}

function loadImage(source: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('Could not decode image'))
    image.src = source
  })
}

/**
 * Reads an uploaded file and returns a persistent data URL. Non-image files are
 * returned untouched; large images are downscaled through a canvas so the
 * resulting string survives a page refresh without bloating storage.
 */
export async function imageFileToDataUrl(file: File): Promise<string> {
  const dataUrl = await readAsDataUrl(file)

  if (!file.type.startsWith('image/')) return dataUrl

  try {
    const image = await loadImage(dataUrl)
    const scale = Math.min(1, MAX_DIMENSION / Math.max(image.width, image.height))

    if (scale === 1 && dataUrl.length < SKIP_DOWNSCALE_BYTES) return dataUrl

    const width = Math.max(1, Math.round(image.width * scale))
    const height = Math.max(1, Math.round(image.height * scale))

    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const context = canvas.getContext('2d')
    if (!context) return dataUrl

    context.drawImage(image, 0, 0, width, height)

    const hasAlpha =
      dataUrl.startsWith('data:image/png') || dataUrl.startsWith('data:image/webp')
    const format = hasAlpha ? 'image/webp' : 'image/jpeg'

    return canvas.toDataURL(format, QUALITY)
  } catch {
    return dataUrl
  }
}
