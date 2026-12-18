import { useId } from 'react'

interface IsErrorBotProps {
  className?: string
  size?: number
}

export default function IsErrorBot({ className, size = 48 }: IsErrorBotProps) {
  const maskId = useId()

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <mask id={maskId}>
          <rect width="24" height="24" fill="white" />
          <rect
            x="6.6"
            y="5.6"
            width="2.3"
            height="6.2"
            rx="1.15"
            transform="rotate(28 7.75 8.7)"
            fill="black"
          />
          <rect
            x="12.1"
            y="5.6"
            width="2.3"
            height="6.2"
            rx="1.15"
            transform="rotate(-26 13.25 8.7)"
            fill="black"
          />
        </mask>
      </defs>
      <circle cx="12" cy="12" r="9.5" fill="currentColor" mask={`url(#${maskId})`} />
    </svg>
  )
}
