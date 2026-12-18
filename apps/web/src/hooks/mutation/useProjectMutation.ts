import { useMutation, useQueryClient } from '@tanstack/react-query'
import { projectService, type UpdateProjectPayload } from '../../api/services/projectService'
import type { ProjectWithTaskCounts } from '../../types/Project'

export function useUpdateProject() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: UpdateProjectPayload) => projectService.updateProject(payload),
    onSuccess: (updatedProject) => {
      queryClient.setQueryData(['projects'], (old: ProjectWithTaskCounts[] | undefined) =>
        old?.map((p) => (p.id === updatedProject.id ? { ...p, ...updatedProject } : p))
      )
    },
  })
}
