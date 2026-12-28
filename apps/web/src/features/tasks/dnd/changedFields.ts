import type { TaskSummary } from '@taskflow/contracts'

export type TaskMoveChanges = Partial<Pick<TaskSummary, 'status' | 'priority' | 'due_date'>>

export function changedFields(task: TaskSummary, changes: TaskMoveChanges): TaskMoveChanges | null {
  const entries = Object.entries(changes).filter(
    ([field, value]) => task[field as keyof TaskMoveChanges] !== value
  )
  return entries.length ? Object.fromEntries(entries) : null
}
