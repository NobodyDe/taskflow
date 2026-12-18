import type { ProjectStatus } from '@taskflow/contracts'

interface ProjectStatusConfig {
  label: string
  color: string
}

export const PROJECT_STATUS: Record<ProjectStatus, ProjectStatusConfig> = {
  planning: { label: 'Planejando', color: '#8a8a93' },
  in_progress: { label: 'Em progresso', color: '#60a5fa' },
  at_risk: { label: 'Em risco', color: '#fb923c' },
  on_hold: { label: 'Em espera', color: '#a78bfa' },
  completed: { label: 'Concluído', color: '#4ade80' },
}
