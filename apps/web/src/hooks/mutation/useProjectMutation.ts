import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { ProjectWithTaskCounts, UpdateProjectInput } from '@taskflow/contracts'
import { projectService } from '../../api/services/projectService'

export function useUpdateProject() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: UpdateProjectInput) => projectService.updateProject(payload),
    onSuccess: (updatedProject) => {
      queryClient.setQueryData(['projects'], (old: ProjectWithTaskCounts[] | undefined) =>
        old?.map((p) => (p.id === updatedProject.id ? { ...p, ...updatedProject } : p))
      )
    },
  })
}
