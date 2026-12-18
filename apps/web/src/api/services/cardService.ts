import type { CardProps } from '../../types/CardProps'
import { request } from '../request'

export class cardService {
  static async getCards(columnId: string, projectId: string) {
    return request<CardProps[]>('/cards', { params: { columnId, projectId } })
  }
}
