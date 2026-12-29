import { useMutation, useQuery, useQueryClient, type QueryKey } from '@tanstack/react-query'
import type { CreateTagInput, Tag, UserTag } from '@taskflow/contracts'
import { request } from '@/lib/api-client'

const USER_TAGS_PATH = '/users/me/tags'

const tagKeys = {
  list: (projectId: string) => ['tags', projectId] as const,
  user: ['user-tags'] as const,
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

export function getUserTags() {
  return request<UserTag[]>(USER_TAGS_PATH)
}

export function createUserTag(input: CreateTagInput) {
  return request<UserTag>(USER_TAGS_PATH, { method: 'POST', body: input })
}

export function useTags(projectId: string, enabled: boolean) {
  return useQuery({
    queryKey: tagKeys.list(projectId),
    queryFn: () => getTags(projectId),
    enabled,
  })
}

export function useUserTags(enabled: boolean) {
  return useQuery({ queryKey: tagKeys.user, queryFn: getUserTags, enabled })
}

function useCreateInCatalog<T extends UserTag>(
  queryKey: QueryKey,
  create: (input: CreateTagInput) => Promise<T>
) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: create,
    onSuccess: (tag) => {
      client.setQueryData<T[]>(queryKey, (old = []) =>
        old.some((item) => item.id === tag.id) ? old : [...old, tag]
      )
    },
    onSettled: () => client.invalidateQueries({ queryKey }),
  })
}

export function useCreateTag(projectId: string) {
  return useCreateInCatalog(tagKeys.list(projectId), (input) => createTag(projectId, input))
}

export function useCreateUserTag() {
  return useCreateInCatalog(tagKeys.user, createUserTag)
}
