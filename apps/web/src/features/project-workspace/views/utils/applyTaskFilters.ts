import { PRIORITIES, TASK_STATUSES, type TaskSummary } from '@taskflow/contracts'
import { parseApiDate } from '../../../../lib/date/parseApiDate.ts'
import type { TaskSortKey } from '../constants/taskFilters'

export interface TasksViewFilterState {
  search: string
  priorities: TaskSummary['priority'][]
  sort: TaskSortKey
}

export const DEFAULT_TASKS_FILTER_STATE: Readonly<TasksViewFilterState> = Object.freeze({
  search: '',
  priorities: [],
  sort: 'manual',
})

function priorityRank(priority: TaskSummary['priority']) {
  return priority === null ? PRIORITIES.length : PRIORITIES.indexOf(priority)
}

function compareTasks(a: TaskSummary, b: TaskSummary, sort: TaskSortKey) {
  switch (sort) {
    case 'priority':
      return priorityRank(a.priority) - priorityRank(b.priority)
    case 'due_date':
      if (!a.due_date || !b.due_date) return Number(!a.due_date) - Number(!b.due_date)
      return a.due_date.localeCompare(b.due_date)
    case 'title':
      return a.title.localeCompare(b.title, 'pt-BR', { sensitivity: 'base' })
    case 'created_at':
      return parseApiDate(b.created_at).getTime() - parseApiDate(a.created_at).getTime()
    case 'manual':
      return a.position - b.position
  }
}

export function applyTaskFilters(
  tasks: readonly TaskSummary[],
  { search, priorities, sort }: TasksViewFilterState
) {
  const query = search.trim().toLowerCase()
  const visible = tasks.filter((task) => {
    if (priorities.length && !priorities.includes(task.priority)) return false
    return (
      !query ||
      task.title.toLowerCase().includes(query) ||
      task.description?.toLowerCase().includes(query) ||
      task.tags.some((tag) => tag.name.toLowerCase().includes(query))
    )
  })

  return visible.sort(
    (a, b) => compareTasks(a, b, sort) || a.position - b.position || a.id.localeCompare(b.id)
  )
}

export function groupBoardTasks(tasks: readonly TaskSummary[], filters: TasksViewFilterState) {
  const visible = applyTaskFilters(tasks, filters)
  return TASK_STATUSES.map((status) => ({
    status,
    tasks: visible.filter((task) => task.status === status),
  })).filter((column) => column.tasks.length > 0)
}
