export type ProjectStatus = 'planning' | 'in_progress' | 'at_risk' | 'on_hold' | 'completed'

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
