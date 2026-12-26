import { useState, type FormEvent, type KeyboardEvent } from 'react'
import { ArrowUp, Paperclip } from 'lucide-react'
import type { RichTextDoc, Task } from '@taskflow/contracts'
import { useCreateComment } from '@/features/comments/api'
import { ApiError } from '@/lib/api-client'
import { useAuthStore } from '@/stores/useAuthStore'
import TaskBodyEditor from '../body/TaskBodyEditor'
import CommentAvatar from './CommentAvatar'
import { commentTextClass } from './commentStyles'

interface CommentComposerProps {
  task: Task
  /** Comentário que está sendo respondido. Sem ele, o envio abre uma nova conversa. */
  parentId?: string
}

function sendErrorMessage(error: unknown) {
  if (error instanceof ApiError) {
    if (error.status === 413) return 'O comentário ficou grande demais. Reduza o texto para enviar.'
    const message = (error.data as { message?: unknown } | null)?.message
    if (typeof message === 'string') return message
  }
  return 'Não foi possível enviar o comentário. Tente novamente.'
}

export default function CommentComposer({ task, parentId }: CommentComposerProps) {
  const user = useAuthStore((state) => state.user)
  const create = useCreateComment(task.project_id, task.id)
  const [draft, setDraft] = useState<RichTextDoc | null>(null)
  const [sentCount, setSentCount] = useState(0)
  const label = parentId ? 'Deixe uma resposta…' : 'Deixe um comentário…'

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
    <form onSubmit={handleSubmit} onKeyDown={submitOnShortcut} className="px-[18px] py-2.5">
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
