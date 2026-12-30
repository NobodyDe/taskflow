import type { CreateUploadInput, ImageMimeType, UploadTicket } from '@taskflow/contracts'
import { ApiError, request, uploadToUrl } from '@/lib/api-client'
import { imageFileError } from '@/lib/imageFile'

class ImageFileError extends Error {}

export function createUpload(input: CreateUploadInput) {
  return request<UploadTicket>('/files/uploads', { method: 'POST', body: input })
}

/** Envia direto ao storage e devolve o id, que ainda precisa ser confirmado por quem usa a foto. */
export async function uploadImage(file: File): Promise<string> {
  const invalid = imageFileError(file)
  if (invalid) throw new ImageFileError(invalid)

  const { file_id, upload_url } = await createUpload({
    original_name: file.name,
    mime_type: file.type as ImageMimeType,
    size_bytes: file.size,
  })
  await uploadToUrl(upload_url, file)
  return file_id
}

export function imageErrorMessage(error: unknown): string | null {
  if (!error) return null
  if (error instanceof ImageFileError) return error.message
  if (error instanceof ApiError && error.status === 400) {
    const { message } = (error.data ?? {}) as { message?: unknown }
    if (typeof message === 'string') return message
  }
  return 'Não foi possível salvar a foto. Tente de novo.'
}
