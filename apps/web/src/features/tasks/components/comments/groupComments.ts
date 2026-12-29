import type { CommentBase, TaskComment } from '@taskflow/contracts'

export interface CommentThreadData<T extends CommentBase = TaskComment> {
  comment: T
  replies: T[]
}

export function groupComments<T extends CommentBase>(comments: T[]): CommentThreadData<T>[] {
  return comments
    .filter((comment) => !comment.parent_comment_id)
    .map((comment) => ({
      comment,
      replies: comments.filter((reply) => reply.parent_comment_id === comment.id),
    }))
}
