import type { Project } from '@taskflow/contracts'
import { getDueState, type DueState } from '../../../lib/date/getDueState.ts'
import { parseApiDate } from '../../../lib/date/parseApiDate.ts'
import { isProjectClosed } from './isProjectClosed.ts'

export function getProjectDueState(
  project: Pick<Project, 'status' | 'due_at'>,
  now: Date = new Date()
): DueState {
  if (isProjectClosed(project.status)) return 'on_track'
  return getDueState(parseApiDate(project.due_at), now)
}
