import { useId } from 'react'

interface AgentIconProps {
  className?: string
  size?: number
}

export default function AgentIcon({ className, size = 16 }: AgentIconProps) {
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
            x="12.1"
            y="6.6"
            width="2.7"
            height="5.1"
            rx="1.35"
            transform="rotate(-22 13.45 9.15)"
            fill="black"
          />
          <rect
            x="16.5"
            y="6.0"
            width="2.0"
            height="4.5"
            rx="1.0"
            transform="rotate(-24 17.5 8.25)"
            fill="black"
          />
        </mask>
      </defs>
      <circle cx="12" cy="12" r="9.5" fill="currentColor" mask={`url(#${maskId})`} />
    </svg>
  )
}
