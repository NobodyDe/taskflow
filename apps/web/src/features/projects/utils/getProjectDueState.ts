import type { Project } from '@/types/Project'
import { getDueState, type DueState } from '@/lib/date/getDueState'
import { parseApiDate } from '@/lib/date/parseApiDate'

export function getProjectDueState(
  project: Pick<Project, 'status' | 'due_at'>,
  now: Date = new Date()
): DueState {
  if (project.status === 'completed') return 'on_track'
  return getDueState(parseApiDate(project.due_at), now)
}
