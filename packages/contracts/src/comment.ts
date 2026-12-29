import type { ProjectMember } from './project'
import type { RichTextDoc } from './richText'

export interface CommentBase {
  id: string
  /** Preenchido só nas respostas: aponta para o comentário que abriu a conversa. */
  parent_comment_id: string | null
  body_json: RichTextDoc
  created_at: string
  author: ProjectMember
}

export interface TaskComment extends CommentBase {
  task_id: string
}

export interface ProjectComment extends CommentBase {
  project_id: string
}

export interface CreateCommentInput {
  body_json: RichTextDoc
  parent_comment_id?: string | null
}

export type CreateTaskCommentInput = CreateCommentInput
export type CreateProjectCommentInput = CreateCommentInput
