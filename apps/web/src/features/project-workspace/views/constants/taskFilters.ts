export const TASK_SORT_KEYS = ['manual', 'priority', 'due_date', 'title', 'created_at'] as const
export type TaskSortKey = (typeof TASK_SORT_KEYS)[number]

export const TASK_SORT_LABELS: Record<TaskSortKey, string> = {
  manual: 'Manual',
  priority: 'Prioridade',
  due_date: 'Prazo',
  title: 'Título (A–Z)',
  created_at: 'Mais recentes',
}
