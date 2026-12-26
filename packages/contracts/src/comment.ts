import type { ProjectMember } from './project'
import type { RichTextDoc } from './richText'

export interface TaskComment {
  id: string
  task_id: string
  /** Preenchido só nas respostas: aponta para o comentário que abriu a conversa. */
  parent_comment_id: string | null
  body_json: RichTextDoc
  created_at: string
  author: ProjectMember
}

export interface CreateTaskCommentInput {
  body_json: RichTextDoc
  parent_comment_id?: string | null
}
