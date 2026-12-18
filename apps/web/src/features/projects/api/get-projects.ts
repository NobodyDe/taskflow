import { useQuery } from '@tanstack/react-query'
import type { ProjectWithTaskCounts } from '@taskflow/contracts'
import { request } from '@/lib/api-client'
import { projectKeys } from './keys'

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
