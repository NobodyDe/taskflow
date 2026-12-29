import { useQuery } from '@tanstack/react-query'
import type { ProjectMember } from '@taskflow/contracts'
import { request } from '@/lib/api-client'

const userKeys = {
  all: ['users'] as const,
}

export function getUsers() {
  return request<ProjectMember[]>('/users')
}

export function useUsers() {
  return useQuery({ queryKey: userKeys.all, queryFn: getUsers })
}
