import type { Priority, TaskStatus, TaskSummary } from '@taskflow/contracts'
import { getTaskDueState, parseTaskDueDate } from '../../../../tasks/utils/getTaskDueState.ts'

const PRIORITY_RANK: Record<Priority, number> = {
  critical: 0,
  high: 1,
  medium: 2,
  low: 3,
}

const DAY_MS = 24 * 60 * 60 * 1000

const shortDateFormatter = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'short' })
const weekdayFormatter = new Intl.DateTimeFormat('pt-BR', { weekday: 'short' })

export type StatusCounts = Record<TaskStatus, number>

export interface OverviewProgressMetrics {
  total: number
  done: number
  percent: number
  overdue: number
  counts: StatusCounts
}

export function getOverviewProgress(
  tasks: Pick<TaskSummary, 'status' | 'due_date'>[],
  now: Date = new Date()
): OverviewProgressMetrics {
  const counts: StatusCounts = {
    backlog: 0,
    todo: 0,
    in_progress: 0,
    review: 0,
    done: 0,
  }
  let overdue = 0

  for (const task of tasks) {
    counts[task.status] += 1
    if (task.due_date) {
      const due = parseTaskDueDate(task.due_date)
      if (getTaskDueState(due, task.status, now) === 'overdue') {
        overdue += 1
      }
    }
  }

  const total = tasks.length
  const done = counts.done
  const percent = total > 0 ? Math.round((done / total) * 100) : 0

  return { total, done, percent, overdue, counts }
}

export function getUpcomingTasks<
  T extends Pick<TaskSummary, 'id' | 'status' | 'due_date' | 'priority' | 'created_at'>,
>(tasks: readonly T[], limit = 6): T[] {
  return tasks
    .filter((task) => task.status !== 'done' && task.due_date !== null)
    .sort((a, b) => {
      const dueA = parseTaskDueDate(a.due_date!)?.getTime() ?? Number.POSITIVE_INFINITY
      const dueB = parseTaskDueDate(b.due_date!)?.getTime() ?? Number.POSITIVE_INFINITY
      if (dueA !== dueB) return dueA - dueB

      const rankA = a.priority ? PRIORITY_RANK[a.priority] : 4
      const rankB = b.priority ? PRIORITY_RANK[b.priority] : 4
      if (rankA !== rankB) return rankA - rankB

      return a.id.localeCompare(b.id)
    })
    .slice(0, limit)
}

export function formatUpcomingDueLabel(due: Date, now: Date = new Date()): string {
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
  const startOfDue = new Date(due.getFullYear(), due.getMonth(), due.getDate()).getTime()
  const diffDays = Math.round((startOfDue - startOfToday) / DAY_MS)

  if (diffDays === -1) return 'Ontem'
  if (diffDays === 0) return 'Hoje'
  if (diffDays === 1) return 'Amanhã'
  if (diffDays > 1 && diffDays <= 6) {
    return weekdayFormatter.format(due).replace(/\.$/, '')
  }

  return shortDateFormatter.format(due)
}

export function getDaysUntilDate(target: Date, now: Date = new Date()): number {
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
  const startOfTarget = new Date(target.getFullYear(), target.getMonth(), target.getDate()).getTime()
  return Math.round((startOfTarget - startOfToday) / DAY_MS)
}
