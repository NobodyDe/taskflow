import type { ProjectStatus } from '@taskflow/contracts'
import { PROJECT_STATUS } from '../../constants/projectStatus'

const HEXAGON = 'M8 1.8 13.4 4.9V11.1L8 14.2 2.6 11.1V4.9Z'
// Doze traços iguais ao redor do hexágono (perímetro ≈ 37,3).
const BACKLOG_DASHES = '1.5 1.61'

interface ProjectStatusIconProps {
  status: ProjectStatus
  size?: number
}

export default function ProjectStatusIcon({ status, size = 16 }: ProjectStatusIconProps) {
  const { color } = PROJECT_STATUS[status]
  const isClosed = status === 'completed' || status === 'canceled'

  return (
    <svg width={size} height={size} viewBox="0 0 16 16" className="shrink-0" aria-hidden>
      <path
        d={HEXAGON}
        fill={isClosed ? color : 'none'}
        stroke={color}
        strokeWidth="1.6"
        strokeLinejoin="round"
        strokeDasharray={status === 'backlog' ? BACKLOG_DASHES : undefined}
      />
      {status === 'in_progress' && <path fill={color} d="M8 4.4 11.2 6.2V9.8L8 11.6Z" />}
      {isClosed && (
        <path
          d={status === 'completed' ? 'm5.4 8.1 1.8 1.8 3.5-3.6' : 'm6 6 4 4m0-4-4 4'}
          fill="none"
          stroke="#141416"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </svg>
  )
}
