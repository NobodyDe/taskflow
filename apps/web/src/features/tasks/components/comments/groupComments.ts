import type { TaskComment } from '@taskflow/contracts'

export interface CommentThreadData {
  comment: TaskComment
  replies: TaskComment[]
}

export function groupComments(comments: TaskComment[]): CommentThreadData[] {
  return comments
    .filter((comment) => !comment.parent_comment_id)
    .map((comment) => ({
      comment,
      replies: comments.filter((reply) => reply.parent_comment_id === comment.id),
    }))
}
