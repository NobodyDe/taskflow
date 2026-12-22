import type { TaskAttachment } from './attachment'
import type { Priority } from './priority'
import type { ProjectMember } from './project'
import type { RichTextDoc } from './richText'
import type { Tag } from './tag'
import type { TaskStatus } from './taskStatus'

export interface Task {
  id: string
  project_id: string
  parent_task_id: string | null
  title: string
  description: string | null
  status: TaskStatus
  priority: Priority | null
  created_by: string
  assigned_to: string | null
  due_date: string | null
  completed_at: string | null
  position: number
  comments: number
  created_at: string
  updated_at: string
}

// O corpo só vem no detalhe e na resposta de criação e edição, para não pesar as listas.
export interface TaskWithBody extends Task {
  description_json: RichTextDoc | null
}

export interface TaskSummary extends Task {
  assignee: ProjectMember | null
  tags: Tag[]
  attachments_count: number
}

export interface TaskDetails extends TaskWithBody {
  assignee: ProjectMember | null
  tags: Tag[]
  subtasks: Task[]
  blocked_by: Task[]
  attachments: TaskAttachment[]
}

export interface CreateTaskInput {
  title: string
  description?: string | null
  description_json?: RichTextDoc | null
  status?: TaskStatus
  priority?: Priority | null
  assigned_to?: string | null
  due_date?: string | null
  tag_ids?: string[]
}

export type UpdateTaskInput = Partial<CreateTaskInput>

// Os vínculos podem fazer parte do rascunho antes de a API aceitar sua gravação.
export interface TaskDraft extends CreateTaskInput {
  blocked_by?: string[]
  subtasks?: Omit<TaskDraft, 'subtasks'>[]
}
