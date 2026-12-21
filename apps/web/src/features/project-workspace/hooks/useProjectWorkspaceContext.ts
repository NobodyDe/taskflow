import { useOutletContext } from 'react-router'
import type { ProjectWithTaskCounts, TaskStatus } from '@taskflow/contracts'

export interface ProjectWorkspaceContextValue {
  project: ProjectWithTaskCounts
  openNewTask: (status: TaskStatus) => void
}

export function useProjectWorkspaceContext() {
  return useOutletContext<ProjectWorkspaceContextValue>()
}
