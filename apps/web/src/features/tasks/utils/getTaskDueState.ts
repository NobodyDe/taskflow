import type { TaskStatus } from '@taskflow/contracts'
import { daysUntil, type DueState } from '../../../lib/date/getDueState.ts'

const TASK_DUE_SOON_DAYS = 2

export function parseTaskDueDate(dueDate: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dueDate)
  if (!match) return null
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const date = new Date(year, month - 1, day)
  if (
    Number.isNaN(date.getTime()) ||
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null
  }
  return date
}

export function getTaskDueState(
  dueDate: Date | null,
  status: TaskStatus,
  now: Date = new Date()
): DueState {
  if (!dueDate || status === 'done') return 'on_track'
  const days = daysUntil(dueDate, now)
  if (days < 0) return 'overdue'
  if (days <= TASK_DUE_SOON_DAYS) return 'due_soon'
  return 'on_track'
}
