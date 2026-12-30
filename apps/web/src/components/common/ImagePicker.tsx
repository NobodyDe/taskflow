import { useRef, type ReactNode } from 'react'
import { ImageUp, LoaderCircle, Trash2 } from 'lucide-react'
import { IMAGE_MIME_TYPES } from '@taskflow/contracts'
import { cn } from 'cn'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

interface ImagePickerProps {
  label: string
  hasImage: boolean
  isPending: boolean
  error: string | null
  /** null remove a foto atual. */
  onChange: (file: File | null) => void
  className?: string
  children: ReactNode
}

const triggerClass =
  'relative shrink-0 cursor-pointer rounded-lg transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-progress'

export default function ImagePicker({
  label,
  hasImage,
  isPending,
  error,
  onChange,
  className,
  children,
}: ImagePickerProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const openFiles = () => inputRef.current?.click()

  const content = (
    <>
      {children}
      {isPending && (
        <span className="absolute inset-0 grid place-items-center rounded-lg bg-black/60">
          <LoaderCircle className="size-4 animate-spin text-white" aria-hidden />
        </span>
      )}
    </>
  )

  return (
    <div className={cn('flex min-w-0 items-center gap-2.5', className)}>
      <input
        ref={inputRef}
        type="file"
        accept={IMAGE_MIME_TYPES.join(',')}
        aria-label={label}
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0]
          // Sem limpar, escolher o mesmo arquivo depois de um erro não dispara nada.
          event.target.value = ''
          if (file) onChange(file)
        }}
      />

      {hasImage ? (
        <DropdownMenu>
          <DropdownMenuTrigger
            type="button"
            disabled={isPending}
            aria-label={label}
            aria-busy={isPending}
            className={triggerClass}
          >
            {content}
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-44">
            <DropdownMenuItem onSelect={openFiles} className="gap-2">
              <ImageUp className="size-4" aria-hidden />
              Trocar foto
            </DropdownMenuItem>
            <DropdownMenuItem
              onSelect={() => onChange(null)}
              className="gap-2 text-danger focus:bg-danger/10 focus:text-danger"
            >
              <Trash2 className="size-4" aria-hidden />
              Remover foto
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ) : (
        <button
          type="button"
          disabled={isPending}
          aria-label={label}
          aria-busy={isPending}
          title={label}
          onClick={openFiles}
          className={triggerClass}
        >
          {content}
        </button>
      )}

      {error && (
        <p role="alert" className="min-w-0 text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  )
}
