import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { Project, ProjectWithTaskCounts, UpdateProjectInput } from '@taskflow/contracts'
import { request } from '@/lib/api-client'

export const projectKeys = {
  all: ['projects'] as const,
}

export function getProjects() {
  return request<ProjectWithTaskCounts[]>('/projects')
}

export function useProjects() {
  return useQuery({
    queryKey: projectKeys.all,
    queryFn: getProjects,
    staleTime: 1000 * 60 * 10,
  })
}

export function updateProject(payload: UpdateProjectInput) {
  return request<Project>('/projects', { method: 'PATCH', body: payload })
}

export function useUpdateProject() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: updateProject,
    onSuccess: (updatedProject) => {
      queryClient.setQueryData(projectKeys.all, (old: ProjectWithTaskCounts[] | undefined) =>
        old?.map((p) => (p.id === updatedProject.id ? { ...p, ...updatedProject } : p))
      )
    },
  })
}
