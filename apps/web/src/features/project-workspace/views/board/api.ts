import { useQuery } from '@tanstack/react-query'
import { request } from '@/lib/api-client'
import type { CardProps } from './types/CardProps'
import type { initialColumnProps } from './types/initialColumnProps'

export const boardKeys = {
  columns: (projectId: string) => ['columns', projectId] as const,
  cards: (projectId: string, columnId: string) => ['cards', projectId, columnId] as const,
}

export function getColumns(projectId: string) {
  return request<initialColumnProps[]>('/columns', { params: { projectId } })
}

export function useColumns(projectId: string) {
  return useQuery({
    queryKey: boardKeys.columns(projectId),
    queryFn: () => getColumns(projectId),
  })
}

export function getCards(projectId: string, columnId: string) {
  return request<CardProps[]>('/cards', { params: { columnId, projectId } })
}

export function useCards(projectId: string, columnId: string) {
  return useQuery({
    queryKey: boardKeys.cards(projectId, columnId),
    queryFn: () => getCards(projectId, columnId),
  })
}
