import type { Task } from '@taskflow/contracts'
import { useComments } from '@/features/comments/api'
import CommentComposer from './CommentComposer'
import CommentThread from './CommentThread'
import { commentCardClass } from './commentStyles'
import { groupComments } from './groupComments'

export default function TaskComments({ task }: { task: Task }) {
  const {
    data: comments = [],
    isPending,
    isLoadingError,
    refetch,
  } = useComments(task.project_id, task.id)

  return (
    <div className="space-y-3">
      {isPending && (
        <p role="status" className="text-xs text-zinc-500">
          Carregando comentários…
        </p>
      )}
      {isLoadingError && (
        <p role="alert" className="text-xs text-red-300">
          Não foi possível carregar os comentários.{' '}
          <button type="button" onClick={() => refetch()} className="underline underline-offset-2">
            Tentar novamente
          </button>
        </p>
      )}
      {comments.length > 0 && (
        <ol aria-label="Comentários" className="space-y-3">
          {groupComments(comments).map((thread) => (
            <CommentThread key={thread.comment.id} task={task} {...thread} />
          ))}
        </ol>
      )}
      <div className={commentCardClass}>
        <CommentComposer task={task} />
      </div>
    </div>
  )
}
