import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  PROJECT_STATUSES,
  type CreateProjectInput,
  type Project,
  type ProjectActivityItem,
  type ProjectStatus,
  type ProjectWithTaskCounts,
  type UpdateProjectInput,
} from '@taskflow/contracts'
import { uploadImage } from '@/features/files/api'
import { request } from '@/lib/api-client'

export const projectKeys = {
  all: ['projects'] as const,
  activity: (projectId: string) => ['project-activity', projectId] as const,
}

export function getProjectActivity(projectId: string, limit = 8) {
  return request<ProjectActivityItem[]>(`/projects/${projectId}/activity`, {
    params: { limit: String(limit) },
  })
}

export function useProjectActivity(projectId: string, limit = 8) {
  return useQuery({
    queryKey: [...projectKeys.activity(projectId), limit] as const,
    queryFn: () => getProjectActivity(projectId, limit),
  })
}

export function isValidProjectStatus(status: string): status is ProjectStatus {
  return (PROJECT_STATUSES as readonly string[]).includes(status)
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

export function createProject(input: CreateProjectInput) {
  return request<ProjectWithTaskCounts>('/projects', { method: 'POST', body: input })
}

export function useCreateProject() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createProject,
    onSuccess: (project) => {
      // A página do projeto o procura nesta lista: ele precisa estar aqui antes de navegar.
      queryClient.setQueryData<ProjectWithTaskCounts[]>(
        projectKeys.all,
        (old) => old && [...old, project]
      )
      void queryClient.invalidateQueries({ queryKey: projectKeys.all })
    },
  })
}

export function updateProject(payload: UpdateProjectInput) {
  if (payload.status !== undefined && !isValidProjectStatus(payload.status)) {
    return Promise.reject(new Error(`Status de projeto inválido: ${String(payload.status)}`))
  }

  return request<Project>('/projects', { method: 'PATCH', body: payload })
}

export function useUpdateProject() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: updateProject,
    onMutate: async (payload) => {
      await queryClient.cancelQueries({ queryKey: projectKeys.all })

      const previousProjects = queryClient.getQueryData<ProjectWithTaskCounts[]>(projectKeys.all)

      const { projectId, ...changes } = payload
      queryClient.setQueryData<ProjectWithTaskCounts[]>(projectKeys.all, (old) =>
        old?.map((project) =>
          project.id === projectId
            ? { ...project, ...changes, updated_at: new Date().toISOString() }
            : project
        )
      )

      return { previousProjects }
    },
    onError: (_error, _payload, context) => {
      if (context?.previousProjects) {
        queryClient.setQueryData(projectKeys.all, context.previousProjects)
      }
    },
    onSuccess: (updatedProject) => {
      queryClient.setQueryData<ProjectWithTaskCounts[]>(projectKeys.all, (old) =>
        old?.map((project) =>
          project.id === updatedProject.id ? { ...project, ...updatedProject } : project
        )
      )
    },
  })
}

/** null remove a foto. Devolve a URL que passa a valer. */
export async function saveProjectImage(projectId: string, file: File | null) {
  const path = `/projects/${projectId}/image`
  if (!file) {
    await request(path, { method: 'DELETE' })
    return null
  }
  const file_id = await uploadImage(file)
  const { image_url } = await request<{ image_url: string }>(path, {
    method: 'PUT',
    body: { file_id },
  })
  return image_url
}

interface SaveProjectImageInput {
  projectId: string
  file: File | null
}

export function useSaveProjectImage() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ projectId, file }: SaveProjectImageInput) => saveProjectImage(projectId, file),
    onSuccess: async (image_url, { projectId }) => {
      // Uma lista pedida antes da troca traria de volta a URL que já foi apagada.
      await queryClient.cancelQueries({ queryKey: projectKeys.all })
      queryClient.setQueryData<ProjectWithTaskCounts[]>(projectKeys.all, (old) =>
        old?.map((project) => (project.id === projectId ? { ...project, image_url } : project))
      )
    },
  })
}
