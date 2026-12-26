import type { Task } from '@taskflow/contracts'
import CommentComposer from './CommentComposer'
import CommentItem from './CommentItem'
import { commentCardClass } from './commentStyles'
import type { CommentThreadData } from './groupComments'

interface CommentThreadProps extends CommentThreadData {
  task: Task
}

export default function CommentThread({ task, comment, replies }: CommentThreadProps) {
  return (
    <li className={`${commentCardClass} divide-y divide-[#222325]`}>
      <CommentItem comment={comment} />
      {replies.map((reply) => (
        <CommentItem key={reply.id} comment={reply} />
      ))}
      <CommentComposer task={task} parentId={comment.id} />
    </li>
  )
}
