// A ordem também define a sequência das colunas no quadro e no enum do Postgres.
export const TASK_STATUSES = ['backlog', 'todo', 'in_progress', 'review', 'done'] as const

export type TaskStatus = (typeof TASK_STATUSES)[number]
