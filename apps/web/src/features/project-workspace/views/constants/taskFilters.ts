import type { Priority } from '@taskflow/contracts'

export const TASK_SORT_KEYS = ['manual', 'priority', 'due_date', 'title', 'created_at'] as const
export type TaskSortKey = (typeof TASK_SORT_KEYS)[number]

export const TASK_SORT_LABELS: Record<TaskSortKey, string> = {
  manual: 'Manual',
  priority: 'Prioridade',
  due_date: 'Prazo',
  title: 'Título (A–Z)',
  created_at: 'Mais recentes',
}

interface TaskPriorityConfig {
  label: string
  color: string
}

export const TASK_PRIORITY_CONFIG: Record<Priority, TaskPriorityConfig> = {
  critical: { label: 'Crítico', color: '#f87171' },
  high: { label: 'Alto', color: '#fb923c' },
  medium: { label: 'Médio', color: '#facc15' },
  low: { label: 'Baixo', color: '#4ade80' },
}
