import type { Project, ProjectStatus, ProjectWithTaskCounts } from '../../types/Project'
import { request } from '../request'

export interface UpdateProjectPayload {
  projectId: string
  name?: string
  description?: string
  status?: ProjectStatus
  due_at?: string
}

export class projectService {
  static async getProjects() {
    return request<ProjectWithTaskCounts[]>('/projects')
  }
  static async updateProject(payload: UpdateProjectPayload) {
    return request<Project>('/projects', { method: 'PATCH', body: payload })
  }
}
