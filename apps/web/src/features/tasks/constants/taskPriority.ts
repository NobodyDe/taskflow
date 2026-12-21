import type { Priority } from '@taskflow/contracts'

interface TaskPriorityConfig {
  label: string
  color: string
}

export const TASK_PRIORITY_CONFIG: Record<Priority, TaskPriorityConfig> = {
  critical: { label: 'Urgente', color: '#f87171' },
  high: { label: 'Alta', color: '#fb923c' },
  medium: { label: 'Média', color: '#facc15' },
  low: { label: 'Baixa', color: '#4ade80' },
}

export const NO_PRIORITY = { label: 'Sem prioridade', color: '#92929c' }
