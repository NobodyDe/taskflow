import { useDraggable, useDroppable } from '@dnd-kit/react'
import type { TaskSummary } from '@taskflow/contracts'
import type { TaskMoveChanges } from './changedFields'

const TASK = 'task'

export interface TaskDragData extends Record<string, unknown> {
  label: string
  task: TaskSummary
}

export interface TaskDropData extends Record<string, unknown> {
  label: string
  changes: TaskMoveChanges
}

interface TaskDndOptions {
  disabled?: boolean
}

export function useTaskDrag(task: TaskSummary, { disabled = false }: TaskDndOptions = {}) {
  return useDraggable<TaskDragData>({
    id: task.id,
    type: TASK,
    disabled,
    data: { label: task.title, task },
  })
}

export function useTaskDrop(
  id: string,
  data: TaskDropData,
  { disabled = false }: TaskDndOptions = {}
) {
  return useDroppable<TaskDropData>({ id, accept: TASK, disabled, data })
}
