import type { ComponentProps } from 'react'

interface InputElementProps extends ComponentProps<'input'> {
  error?: string
}

export default function InputElement({ error, className = '', ...props }: InputElementProps) {
  return (
    <div className="text-left">
      <input
        aria-invalid={Boolean(error)}
        className={`h-11 w-full rounded-lg border border-line bg-void px-3.5 text-sm text-foreground transition-colors outline-none placeholder:text-subtle focus:border-muted aria-invalid:border-danger ${className}`}
        {...props}
      />
      {error && <p className="mt-1.5 text-xs text-danger">{error}</p>}
    </div>
  )
}
