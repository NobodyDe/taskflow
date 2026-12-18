import { RotateCcw } from 'lucide-react'
import { ApiError } from '@/api/request'
import IsErrorBot from '@/components/icons/IsErrorBot'

interface ApiErrorStateProps {
  error: unknown
  onRetry?: () => void
}

function extractErrorDetails(error: unknown) {
  if (error instanceof ApiError) {
    const data = error.data
    let message = error.message

    if (typeof data === 'string' && data.trim()) {
      message = data
    } else if (data && typeof data === 'object') {
      const record = data as Record<string, unknown>
      if (typeof record.message === 'string' && record.message.trim()) {
        message = record.message
      } else if (typeof record.error === 'string' && record.error.trim()) {
        message = record.error
      }
    }

    return {
      status: String(error.status),
      message,
    }
  }

  if (error instanceof Error) {
    return {
      status: 'Erro',
      message: error.message,
    }
  }

  return {
    status: 'Erro',
    message: 'Não foi possível completar a requisição.',
  }
}

export default function ApiErrorState({ error, onRetry }: ApiErrorStateProps) {
  const { status, message } = extractErrorDetails(error)

  return (
    <section className="flex flex-1 flex-col items-center justify-center bg-background px-6 text-center">
      <div className="mb-5 flex size-16 items-center justify-center rounded-2xl border border-border bg-card shadow-lg">
        <IsErrorBot size={36} className="text-primary" />
      </div>

      <h1 className="mb-2 text-2xl font-bold tracking-tight text-foreground">{status}</h1>
      <p className="mb-6 max-w-md text-sm leading-relaxed text-muted-foreground">
        Erro: {message}
      </p>

      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-2 rounded-lg border border-input bg-card px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
        >
          <RotateCcw className="size-4" />
          Tentar novamente
        </button>
      )}
    </section>
  )
}
