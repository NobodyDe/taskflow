import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { CreateTagInput, Tag } from '@taskflow/contracts'
import { request } from '@/lib/api-client'

const tagKeys = {
  list: (projectId: string) => ['tags', projectId] as const,
}

function tagsPath(projectId: string) {
  return `/projects/${projectId}/tags`
}

export function getTags(projectId: string) {
  return request<Tag[]>(tagsPath(projectId))
}

export function createTag(projectId: string, input: CreateTagInput) {
  return request<Tag>(tagsPath(projectId), { method: 'POST', body: input })
}

export function useTags(projectId: string, enabled: boolean) {
  return useQuery({
    queryKey: tagKeys.list(projectId),
    queryFn: () => getTags(projectId),
    enabled,
  })
}

export function useCreateTag(projectId: string) {
  const client = useQueryClient()
  const queryKey = tagKeys.list(projectId)
  return useMutation({
    mutationFn: (input: CreateTagInput) => createTag(projectId, input),
    onSuccess: (tag) => {
      client.setQueryData<Tag[]>(queryKey, (old = []) =>
        old.some((item) => item.id === tag.id) ? old : [...old, tag]
      )
    },
    onSettled: () => client.invalidateQueries({ queryKey }),
  })
}
