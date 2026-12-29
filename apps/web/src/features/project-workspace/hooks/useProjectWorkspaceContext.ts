import { useOutletContext } from 'react-router'
import type { ProjectWithTaskCounts, TaskStatus } from '@taskflow/contracts'

export interface OpenNewTaskOptions {
  dueDate?: string | null
}

export interface ProjectWorkspaceContextValue {
  project: ProjectWithTaskCounts
  openNewTask: (status: TaskStatus, options?: OpenNewTaskOptions) => void
}

export function useProjectWorkspaceContext() {
  return useOutletContext<ProjectWorkspaceContextValue>()
}
