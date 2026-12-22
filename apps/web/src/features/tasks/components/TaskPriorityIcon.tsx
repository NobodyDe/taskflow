import type { Priority } from '@taskflow/contracts'
import { NO_PRIORITY, TASK_PRIORITY_CONFIG } from '../constants/taskPriority'

interface TaskPriorityIconProps {
  priority: Priority | null
  colored?: boolean
  className?: string
}

export default function TaskPriorityIcon({
  priority,
  colored = false,
  className = 'size-4',
}: TaskPriorityIconProps) {
  const level = priority === 'high' ? 3 : priority === 'medium' ? 2 : 1
  const color = priority ? TASK_PRIORITY_CONFIG[priority].color : NO_PRIORITY.color

  return (
    <svg
      viewBox="0 0 16 16"
      aria-hidden
      fill="currentColor"
      style={colored ? { color } : undefined}
      className={`${className} shrink-0 ${colored ? '' : 'text-[#a1a2a4]'}`.trim()}
    >
      {!priority ? (
        <path stroke="currentColor" strokeWidth="1.6" strokeDasharray="3 2" d="M1.5 8h13" />
      ) : priority === 'critical' ? (
        <path
          fillRule="evenodd"
          d="M3.5.5h9a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3h-9a3 3 0 0 1-3-3v-9a3 3 0 0 1 3-3ZM7 3.5l.3 6h1.4l.3-6Zm0 7v2h2v-2Z"
        />
      ) : (
        [0, 1, 2].map((i) => (
          <rect
            key={i}
            x={1 + 5.5 * i}
            y={8 - 3.5 * i}
            width="3.4"
            height={6 + 3.5 * i}
            rx=".8"
            opacity={i < level ? 1 : 0.35}
          />
        ))
      )}
    </svg>
  )
}
