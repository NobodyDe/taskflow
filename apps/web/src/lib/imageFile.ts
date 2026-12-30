import { IMAGE_MIME_TYPES, MAX_IMAGE_BYTES } from '@taskflow/contracts'

export function imageFileError({ type, size }: { type: string; size: number }): string | null {
  if (!(IMAGE_MIME_TYPES as readonly string[]).includes(type)) {
    return 'Formato não aceito. Use PNG, JPEG, WebP, GIF, AVIF, TIFF ou SVG.'
  }
  if (size === 0) return 'O arquivo está vazio.'
  if (size > MAX_IMAGE_BYTES) return 'A imagem deve ter até 5 MB.'
  return null
}
