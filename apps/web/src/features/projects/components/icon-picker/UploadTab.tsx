import { useRef, useState } from 'react'
import { ImageUp, Trash2 } from 'lucide-react'
import { IMAGE_MIME_TYPES } from '@taskflow/contracts'
import { imageFileError } from '@/lib/imageFile'

interface UploadTabProps {
  hasImage: boolean
  /** null remove a imagem atual. */
  onChange: (file: File | null) => void
}

export default function UploadTab({ hasImage, onChange }: UploadTabProps) {
  const input = useRef<HTMLInputElement>(null)
  const [error, setError] = useState<string | null>(null)

  function choose(file: File) {
    const invalid = imageFileError(file)
    setError(invalid)
    if (!invalid) onChange(file)
  }

  return (
    <div className="flex flex-col gap-2.5 p-3.5">
      <input
        ref={input}
        type="file"
        accept={IMAGE_MIME_TYPES.join(',')}
        aria-label="Arquivo de imagem"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0]
          // Sem limpar, escolher o mesmo arquivo depois de um erro não dispara nada.
          event.target.value = ''
          if (file) choose(file)
        }}
      />
      <button
        type="button"
        onClick={() => input.current?.click()}
        className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-white/15 px-4 py-8 text-sm font-medium text-[#ebebed] transition-colors hover:border-white/30 hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-indigo-400"
      >
        <ImageUp className="size-5 text-[#9a9b9e]" aria-hidden />
        {hasImage ? 'Trocar imagem' : 'Escolher imagem'}
        <span className="text-xs font-normal text-[#9a9b9e]">
          PNG, JPEG, WebP, GIF, AVIF, TIFF ou SVG de até 5 MB
        </span>
      </button>
      {error && (
        <p role="alert" className="text-xs text-danger">
          {error}
        </p>
      )}
      {hasImage && (
        <button
          type="button"
          onClick={() => onChange(null)}
          className="flex h-9 items-center justify-center gap-2 rounded-lg text-sm font-medium text-danger transition-colors hover:bg-danger/10 focus-visible:outline-2 focus-visible:outline-indigo-400"
        >
          <Trash2 className="size-4" aria-hidden />
          Remover imagem
        </button>
      )}
    </div>
  )
}
