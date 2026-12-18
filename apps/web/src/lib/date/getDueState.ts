export type DueState = 'on_track' | 'due_soon' | 'overdue'

const DUE_SOON_DAYS = 5
const MS_PER_DAY = 1000 * 60 * 60 * 24

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

export function daysUntil(dueAt: Date, now: Date = new Date()): number {
  const diff = startOfDay(dueAt).getTime() - startOfDay(now).getTime()
  return Math.round(diff / MS_PER_DAY)
}

export function getDueState(dueAt: Date, now: Date = new Date()): DueState {
  const days = daysUntil(dueAt, now)
  if (days <= 0) return 'overdue'
  if (days <= DUE_SOON_DAYS) return 'due_soon'
  return 'on_track'
}
