import type { ProjectStatus } from '@taskflow/contracts'
import { PROJECT_STATUS } from '../../constants/projectStatus'
import ProjectStatusIcon from './ProjectStatusIcon'

export default function ProjectStatusBadge({ status }: { status: ProjectStatus }) {
  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border bg-background px-2.5 py-0.5 text-xs font-medium text-foreground/85">
      <ProjectStatusIcon status={status} size={12} />
      {PROJECT_STATUS[status].label}
    </span>
  )
}
