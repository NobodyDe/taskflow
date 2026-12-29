import type { ProjectStatus } from '@taskflow/contracts'

interface ProjectStatusConfig {
  label: string
  color: string
}

export const PROJECT_STATUS: Record<ProjectStatus, ProjectStatusConfig> = {
  backlog: { label: 'Backlog', color: '#f2803a' },
  planned: { label: 'Planned', color: '#a1a2a4' },
  in_progress: { label: 'In Progress', color: '#f0bf00' },
  completed: { label: 'Completed', color: '#5e6ad2' },
  canceled: { label: 'Canceled', color: '#8a8f98' },
}
