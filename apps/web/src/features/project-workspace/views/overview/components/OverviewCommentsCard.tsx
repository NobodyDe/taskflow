import { useState, type FormEvent, type KeyboardEvent } from 'react'
import { ArrowUp, MessageSquare, Paperclip } from 'lucide-react'
import type { ProjectComment, RichTextDoc } from '@taskflow/contracts'
import { useCreateProjectComment, useProjectComments } from '@/features/comments/api'
import TaskBodyEditor from '@/features/tasks/components/body/TaskBodyEditor'
import CommentAvatar from '@/features/tasks/components/comments/CommentAvatar'
import CommentItem from '@/features/tasks/components/comments/CommentItem'
import { commentTextClass } from '@/features/tasks/components/comments/commentStyles'
import { groupComments } from '@/features/tasks/components/comments/groupComments'
import { ApiError } from '@/lib/api-client'
import { useAuthStore } from '@/stores/useAuthStore'

const threadSurfaceClass = 'rounded-xl border border-white/[0.07] bg-[#141416]'

function sendErrorMessage(error: unknown) {
  if (error instanceof ApiError) {
    if (error.status === 413) return 'O comentário ficou grande demais. Reduza o texto para enviar.'
    const message = (error.data as { message?: unknown } | null)?.message
    if (typeof message === 'string') return message
  }
  return 'Não foi possível enviar o comentário. Tente novamente.'
}

interface ProjectCommentComposerProps {
  projectId: string
  parentId?: string
}

function ProjectCommentComposer({ projectId, parentId }: ProjectCommentComposerProps) {
  const user = useAuthStore((state) => state.user)
  const create = useCreateProjectComment(projectId)
  const [draft, setDraft] = useState<RichTextDoc | null>(null)
  const [sentCount, setSentCount] = useState(0)
  const label = parentId ? 'Deixe uma resposta…' : 'Escreva uma atualização ou comentário…'

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!draft || create.isPending) return
    create.mutate(
      { body_json: draft, parent_comment_id: parentId },
      {
        onSuccess: () => {
          setDraft(null)
          setSentCount((count) => count + 1)
        },
      }
    )
  }

  function submitOnShortcut(event: KeyboardEvent<HTMLFormElement>) {
    if (event.key !== 'Enter' || !(event.ctrlKey || event.metaKey)) return
    event.preventDefault()
    event.currentTarget.requestSubmit()
  }

  return (
    <form onSubmit={handleSubmit} onKeyDown={submitOnShortcut} className="px-[18px] py-3">
      <div className="flex items-start gap-2.5">
        <div className="mt-1">
          <CommentAvatar initials={user?.initials} color={user?.color_hex} />
        </div>
        <div className="min-w-0 flex-1 py-0.5">
          <TaskBodyEditor
            key={sentCount}
            value={draft}
            editable={!create.isPending}
            autoFocus={sentCount > 0}
            label={label}
            placeholder={label}
            onChange={setDraft}
            className={`${commentTextClass} [&_.is-empty]:before:text-[#5c5d5f]`}
          />
        </div>
        <div className="flex shrink-0 items-center gap-2.5 self-end">
          <button
            type="button"
            disabled
            aria-label="Anexar arquivo ao comentário (em breve)"
            title="Anexos em breve"
            className="grid size-7 place-items-center text-[#5c5d5f] disabled:cursor-not-allowed"
          >
            <Paperclip className="size-3.5" aria-hidden />
          </button>
          <button
            type="submit"
            disabled={!draft || create.isPending}
            aria-label={parentId ? 'Enviar resposta' : 'Enviar comentário'}
            aria-keyshortcuts="Control+Enter Meta+Enter"
            title="Enviar (Ctrl+Enter)"
            className="grid size-6 place-items-center rounded-full bg-[#232325] text-[#98999c] transition-colors enabled:text-white enabled:hover:bg-white/15 disabled:cursor-not-allowed"
          >
            <ArrowUp className="size-3.5" aria-hidden />
          </button>
        </div>
      </div>
      {create.isError && (
        <p role="alert" className="mt-1.5 pl-[30px] text-xs text-red-300">
          {sendErrorMessage(create.error)}
        </p>
      )}
    </form>
  )
}

interface ProjectCommentThreadProps {
  projectId: string
  comment: ProjectComment
  replies: ProjectComment[]
}

function ProjectCommentThread({ projectId, comment, replies }: ProjectCommentThreadProps) {
  return (
    <li className={`${threadSurfaceClass} divide-y divide-white/[0.06]`}>
      <CommentItem comment={comment} />
      {replies.map((reply) => (
        <CommentItem key={reply.id} comment={reply} />
      ))}
      <ProjectCommentComposer projectId={projectId} parentId={comment.id} />
    </li>
  )
}

export default function OverviewCommentsCard({ projectId }: { projectId: string }) {
  const { data: comments = [], isPending, isLoadingError, refetch } = useProjectComments(projectId)
  const threads = groupComments(comments)

  return (
    <section
      aria-labelledby="overview-comments-heading"
      className="rounded-xl border border-white/[0.08] bg-card p-6"
    >
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <h2
            id="overview-comments-heading"
            className="text-[15px] font-semibold tracking-tight text-foreground"
          >
            Comentários
          </h2>
          {comments.length > 0 && (
            <span className="rounded-full bg-white/[0.06] px-2 py-0.5 text-xs font-medium text-muted-foreground tabular-nums">
              {comments.length}
            </span>
          )}
        </div>
        <span className="text-xs text-muted-foreground">Atualizações do projeto</span>
      </header>

      <div className="mt-5 space-y-3.5">
        {isPending && (
          <p role="status" className="text-xs text-muted-foreground">
            Carregando comentários…
          </p>
        )}

        {isLoadingError && (
          <p role="alert" className="text-xs text-red-400">
            Não foi possível carregar os comentários.{' '}
            <button
              type="button"
              onClick={() => refetch()}
              className="underline underline-offset-2"
            >
              Tentar novamente
            </button>
          </p>
        )}

        {!isPending && !isLoadingError && threads.length === 0 && (
          <div className="flex items-center gap-2.5 rounded-lg border border-dashed border-white/[0.08] px-4 py-3 text-sm text-muted-foreground">
            <MessageSquare className="size-4 shrink-0 text-zinc-500" aria-hidden />
            <span>Nenhum comentário ainda. Compartilhe a primeira atualização do projeto.</span>
          </div>
        )}

        {threads.length > 0 && (
          <ol aria-label="Comentários do projeto" className="space-y-3.5">
            {threads.map((thread) => (
              <ProjectCommentThread key={thread.comment.id} projectId={projectId} {...thread} />
            ))}
          </ol>
        )}

        <div className={threadSurfaceClass}>
          <ProjectCommentComposer projectId={projectId} />
        </div>
      </div>
    </section>
  )
}
