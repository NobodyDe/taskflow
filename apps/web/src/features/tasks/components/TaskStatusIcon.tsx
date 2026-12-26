import type { TaskStatus } from '@taskflow/contracts'
import { TASK_STATUS_CONFIG } from '../constants/taskStatus'

// Oito traços iguais ao redor do círculo (circunferência ≈ 40,2).
const BACKLOG_DASHES = '2.4 2.63'

export default function TaskStatusIcon({ status }: { status: TaskStatus }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" className="shrink-0" aria-hidden>
      <circle
        cx="8"
        cy="8"
        r="6.4"
        strokeWidth="1.8"
        stroke={TASK_STATUS_CONFIG[status].color}
        strokeDasharray={status === 'backlog' ? BACKLOG_DASHES : undefined}
        fill={status === 'done' ? TASK_STATUS_CONFIG[status].color : 'none'}
      />
      {status === 'in_progress' && (
        <path fill={TASK_STATUS_CONFIG[status].color} d="M8 3.5a4.5 4.5 0 0 1 0 9Z" />
      )}
      {status === 'review' && (
        <path fill={TASK_STATUS_CONFIG[status].color} d="M8 3.5A4.5 4.5 0 1 1 3.5 8H8Z" />
      )}
      {status === 'done' && (
        <path
          d="m5.2 8 1.9 2 3.9-4"
          fill="none"
          stroke="#17241d"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </svg>
  )
}
