import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { CreateTaskCommentInput, TaskComment } from '@taskflow/contracts'
import { taskKeys } from '@/features/tasks/api'
import { request } from '@/lib/api-client'

const commentKeys = {
  list: (projectId: string, taskId: string) => ['task-comments', projectId, taskId] as const,
}

function commentsPath(projectId: string, taskId: string) {
  return `/projects/${projectId}/tasks/${taskId}/comments`
}

export function getComments(projectId: string, taskId: string) {
  return request<TaskComment[]>(commentsPath(projectId, taskId))
}

export function createComment(projectId: string, taskId: string, input: CreateTaskCommentInput) {
  return request<TaskComment>(commentsPath(projectId, taskId), { method: 'POST', body: input })
}

export function useComments(projectId: string, taskId: string) {
  return useQuery({
    queryKey: commentKeys.list(projectId, taskId),
    queryFn: () => getComments(projectId, taskId),
  })
}

export function useCreateComment(projectId: string, taskId: string) {
  const client = useQueryClient()
  const queryKey = commentKeys.list(projectId, taskId)
  return useMutation({
    mutationFn: (input: CreateTaskCommentInput) => createComment(projectId, taskId, input),
    onSuccess: (comment) => {
      client.setQueryData<TaskComment[]>(queryKey, (old) => old && [...old, comment])
      void client.invalidateQueries({ queryKey })
      // O card do quadro mostra a quantidade de comentários.
      void client.invalidateQueries({ queryKey: taskKeys.list(projectId) })
    },
  })
}
