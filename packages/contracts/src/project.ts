import type { User } from './user'

export type ProjectMember = Pick<
  User,
  'id' | 'first_name' | 'last_name' | 'initials' | 'color_hex' | 'position'
>

// A ordem é a mesma do enum `project_status` no Postgres: não reordenar.
export const PROJECT_STATUSES = ['planning', 'in_progress', 'at_risk', 'on_hold', 'completed'] as const

export type ProjectStatus = (typeof PROJECT_STATUSES)[number]

export interface Project {
  id: string
  name: string
  description: string
  color_hex: string
  status: ProjectStatus
  due_at: string
  owner_id: string
  created_at: string
  updated_at: string
}

export interface ProjectWithTaskCounts extends Project {
  tasks_total: number
  tasks_done: number
}

export interface UpdateProjectInput {
  projectId: string
  name?: string
  description?: string
  color_hex?: string
  status?: ProjectStatus
  due_at?: string
}
