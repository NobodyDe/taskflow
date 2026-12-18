import type { initialColumnProps } from '../../types/initialColumnProps'
import { request } from '../request'

export class columnService {
  static async getColumns(projectId: string) {
    return request<initialColumnProps[]>('/columns', { params: { projectId } })
  }
}
