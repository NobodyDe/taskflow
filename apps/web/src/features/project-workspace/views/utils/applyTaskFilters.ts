import { PRIORITIES, type Priority } from '@taskflow/contracts'
import type { CardProps } from '../board/types/CardProps'
import type { TaskSortKey } from '../constants/taskFilters'

export interface TasksViewFilterState {
  search: string
  priorities: Priority[]
  sort: TaskSortKey
}

export const DEFAULT_TASKS_FILTER_STATE: Readonly<TasksViewFilterState> = Object.freeze({
  search: '',
  priorities: [],
  sort: 'manual',
})

function parseDateMs(value?: string): number | null {
  if (!value) return null
  const ms = Date.parse(value)
  return Number.isNaN(ms) ? null : ms
}

export function applyTaskFilters(
  tasks: CardProps[],
  { search, priorities, sort }: TasksViewFilterState
): CardProps[] {
  const normalizedQuery = search.trim().toLowerCase()

  const filtered = tasks.filter((task) => {
    if (priorities.length > 0 && !priorities.includes(task.priority)) {
      return false
    }

    if (!normalizedQuery) return true

    const matchesTitle = task.title?.toLowerCase().includes(normalizedQuery)
    const matchesDescription = task.description?.toLowerCase().includes(normalizedQuery)
    const matchesTag = task.tags?.some((tag) => tag.toLowerCase().includes(normalizedQuery))

    return Boolean(matchesTitle || matchesDescription || matchesTag)
  })

  if (sort === 'manual') {
    return filtered
  }

  return [...filtered].sort((a, b) => {
    switch (sort) {
      case 'priority':
        return PRIORITIES.indexOf(a.priority) - PRIORITIES.indexOf(b.priority)
      case 'due_date': {
        const aDue = parseDateMs(a.dueDate)
        const bDue = parseDateMs(b.dueDate)
        if (aDue === null && bDue === null) return 0
        if (aDue === null) return 1
        if (bDue === null) return -1
        return aDue - bDue
      }
      case 'title':
        return (a.title ?? '').localeCompare(b.title ?? '', 'pt-BR', { sensitivity: 'base' })
      case 'created_at': {
        const aCreated = parseDateMs(a.createdAt) ?? 0
        const bCreated = parseDateMs(b.createdAt) ?? 0
        return bCreated - aCreated
      }
      default:
        return 0
    }
  })
}
