import { Loader2 } from 'lucide-react'

interface LoadingSpinnerProps {
  label?: string
}

export default function LoadingSpinner({ label }: LoadingSpinnerProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-1 flex-col items-center justify-center gap-3 bg-background"
    >
      <Loader2 className="size-7 animate-spin text-primary" />
      {label && <span className="text-sm text-muted-foreground">{label}</span>}
    </div>
  )
}
