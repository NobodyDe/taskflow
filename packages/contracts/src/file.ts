export const IMAGE_MIME_TYPES = [
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
  'image/avif',
  'image/tiff',
  'image/svg+xml',
] as const

export type ImageMimeType = (typeof IMAGE_MIME_TYPES)[number]

export const MAX_IMAGE_BYTES: number = 5 * 1024 * 1024

export interface CreateUploadInput {
  original_name: string
  mime_type: ImageMimeType
  size_bytes: number
}

export interface UploadTicket {
  /** Identifica o arquivo na confirmação. */
  file_id: string
  /** Recebe o arquivo por PUT, direto no storage. Vale poucos minutos. */
  upload_url: string
}
