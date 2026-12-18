import { useQuery } from '@tanstack/react-query'
import { request } from '@/lib/api-client'
import type { CardProps } from '@/features/board/types/CardProps'
import { boardKeys } from './keys'

export function getCards(projectId: string, columnId: string) {
  return request<CardProps[]>('/cards', { params: { columnId, projectId } })
}

export function useCards(projectId: string, columnId: string) {
  return useQuery({
    queryKey: boardKeys.cards(projectId, columnId),
    queryFn: () => getCards(projectId, columnId),
  })
}
