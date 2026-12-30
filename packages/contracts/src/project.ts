import type { RichTextDoc } from './richText'
import type { UserTag } from './tag'
import type { User } from './user'

export type ProjectMember = Pick<
  User,
  'id' | 'first_name' | 'last_name' | 'initials' | 'color_hex' | 'position' | 'avatar_url'
>

// A ordem é a mesma do enum `project_status` no Postgres: não reordenar.
export const PROJECT_STATUSES = [
  'backlog',
  'planned',
  'in_progress',
  'completed',
  'canceled',
] as const

export type ProjectStatus = (typeof PROJECT_STATUSES)[number]

export interface Project {
  id: string
  name: string
  description: string
  color_hex: string
  /** Nome do ícone. Nulo usa o ícone padrão. */
  icon: string | null
  status: ProjectStatus
  due_at: string
  owner_id: string
  lead_id: string | null
  created_at: string
  updated_at: string
}

export interface ProjectWithTaskCounts extends Project {
  tasks_total: number
  tasks_done: number
  image_url: string | null
  tags: UserTag[]
}

export interface CreateProjectInput {
  name: string
  color_hex: string
  icon?: string | null
  description?: string
  status?: ProjectStatus
  due_at?: string
  lead_id?: string | null
  /** Dono e líder entram como membros mesmo fora desta lista. */
  member_ids?: string[]
  tag_ids?: string[]
  /** Vira o primeiro comentário do projeto. */
  body_json?: RichTextDoc | null
}

export interface UpdateProjectInput {
  projectId: string
  name?: string
  description?: string
  color_hex?: string
  icon?: string | null
  status?: ProjectStatus
  due_at?: string
}
