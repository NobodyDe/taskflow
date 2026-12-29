import type { TaskSummary } from '@taskflow/contracts'
import { parseTaskDueDate } from '../../../../tasks/utils/getTaskDueState.ts'
import { applyTaskFilters, type TasksViewFilterState } from '../../utils/applyTaskFilters.ts'

export interface GroupedCalendarTasks {
  visibleTasks: TaskSummary[]
  tasksByDate: Map<string, TaskSummary[]>
  undatedTasks: TaskSummary[]
}

export function groupCalendarTasks(
  tasks: readonly TaskSummary[],
  filters: TasksViewFilterState
): GroupedCalendarTasks {
  const visibleTasks = applyTaskFilters(tasks, filters)
  const tasksByDate = new Map<string, TaskSummary[]>()
  const undatedTasks: TaskSummary[] = []

  for (const task of visibleTasks) {
    if (!task.due_date || !parseTaskDueDate(task.due_date)) {
      undatedTasks.push(task)
      continue
    }

    const bucket = tasksByDate.get(task.due_date)
    if (bucket) {
      bucket.push(task)
    } else {
      tasksByDate.set(task.due_date, [task])
    }
  }

  return { visibleTasks, tasksByDate, undatedTasks }
}
