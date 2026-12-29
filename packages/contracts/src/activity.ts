import type { ProjectMember } from './project'

export type ProjectActivityType = 'task_created' | 'task_comment' | 'project_comment'

export interface ProjectActivityItem {
  id: string
  type: ProjectActivityType
  created_at: string
  actor: ProjectMember
  task_id: string | null
  task_title: string | null
}
