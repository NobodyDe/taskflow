import { useOutletContext } from 'react-router'
import type { ProjectWithTaskCounts } from '@taskflow/contracts'

export interface ProjectWorkspaceContextValue {
  project: ProjectWithTaskCounts
}

export function useProjectWorkspaceContext() {
  return useOutletContext<ProjectWorkspaceContextValue>()
}
