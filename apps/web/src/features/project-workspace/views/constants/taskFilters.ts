export const TASK_SORT_KEYS = ['priority', 'due_date', 'title', 'created_at'] as const
export type TaskSortKey = (typeof TASK_SORT_KEYS)[number]

export const TASK_SORT_LABELS: Record<TaskSortKey, string> = {
  priority: 'Prioridade',
  due_date: 'Prazo',
  title: 'Título (A–Z)',
  created_at: 'Mais recentes',
}

export const TASK_GROUP_KEYS = ['status', 'priority', 'assignee', 'none'] as const
export type TaskGroupKey = (typeof TASK_GROUP_KEYS)[number]

export const TASK_GROUP_LABELS: Record<TaskGroupKey, string> = {
  status: 'Status',
  priority: 'Prioridade',
  assignee: 'Responsável',
  none: 'Nenhum',
}
