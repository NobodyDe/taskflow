import type { Project, ProjectWithTaskCounts, UpdateProjectInput } from '@taskflow/contracts'
import { request } from '../request'

export class projectService {
  static async getProjects() {
    return request<ProjectWithTaskCounts[]>('/projects')
  }
  static async updateProject(payload: UpdateProjectInput) {
    return request<Project>('/projects', { method: 'PATCH', body: payload })
  }
}
