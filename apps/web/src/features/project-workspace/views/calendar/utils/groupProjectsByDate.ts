import type { ProjectWithTaskCounts } from '@taskflow/contracts'
import { parseApiDate } from '../../../../../lib/date/parseApiDate.ts'
import { toDateKey } from './calendarDates.ts'

export type ProjectCalendarEventKind = 'start' | 'due'

export interface ProjectCalendarEvent {
  id: string
  kind: ProjectCalendarEventKind
  dateKey: string
  project: ProjectWithTaskCounts
}

function pushEvent(
  map: Map<string, ProjectCalendarEvent[]>,
  event: ProjectCalendarEvent
) {
  const bucket = map.get(event.dateKey)
  if (bucket) {
    bucket.push(event)
  } else {
    map.set(event.dateKey, [event])
  }
}

export function groupProjectsByDate(
  projects: readonly ProjectWithTaskCounts[]
): Map<string, ProjectCalendarEvent[]> {
  const byDate = new Map<string, ProjectCalendarEvent[]>()

  for (const project of projects) {
    const startDate = parseApiDate(project.created_at)
    if (!Number.isNaN(startDate.getTime())) {
      const dateKey = toDateKey(startDate)
      pushEvent(byDate, {
        id: `${project.id}:start`,
        kind: 'start',
        dateKey,
        project,
      })
    }

    const dueDate = parseApiDate(project.due_at)
    if (!Number.isNaN(dueDate.getTime())) {
      const dateKey = toDateKey(dueDate)
      pushEvent(byDate, {
        id: `${project.id}:due`,
        kind: 'due',
        dateKey,
        project,
      })
    }
  }

  for (const events of byDate.values()) {
    events.sort((a, b) => {
      if (a.kind !== b.kind) return a.kind === 'start' ? -1 : 1
      return a.project.name.localeCompare(b.project.name, 'pt-BR')
    })
  }

  return byDate
}
