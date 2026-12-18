import { useQuery } from '@tanstack/react-query'
import { request } from '@/lib/api-client'
import type { initialColumnProps } from '@/features/board/types/initialColumnProps'
import { boardKeys } from './keys'

export function getColumns(projectId: string) {
  return request<initialColumnProps[]>('/columns', { params: { projectId } })
}

export function useColumns(projectId: string) {
  return useQuery({
    queryKey: boardKeys.columns(projectId),
    queryFn: () => getColumns(projectId),
  })
}
