import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { Paperclip, Plus } from 'lucide-react'
import { Link } from 'react-router'
import type { ProjectMember, TaskDetails, UpdateTaskInput } from '@taskflow/contracts'
import TaskStatusIcon from '@/features/tasks/components/TaskStatusIcon'
import { TASK_STATUS_CONFIG } from '@/features/tasks/constants/taskStatus'
import TaskActivitySection from './TaskActivitySection'

interface TaskDetailContentProps {
  task: TaskDetails
  members: ProjectMember[]
  isSaving: boolean
  errorMessage: string | null
  onUpdate: (changes: UpdateTaskInput) => void
}

function resizeTextarea(element: HTMLTextAreaElement | null) {
  if (!element) return
  element.style.height = 'auto'
  element.style.height = `${element.scrollHeight}px`
}

export default function TaskDetailContent({
  task,
  members,
  isSaving,
  errorMessage,
  onUpdate,
}: TaskDetailContentProps) {
  const [titleDraft, setTitleDraft] = useState(task.title)
  const [descriptionDraft, setDescriptionDraft] = useState(task.description ?? '')
  const titleRef = useRef<HTMLTextAreaElement>(null)
  const descriptionRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    setTitleDraft(task.title)
  }, [task.title])

  useEffect(() => {
    setDescriptionDraft(task.description ?? '')
  }, [task.description])

  useEffect(() => {
    resizeTextarea(titleRef.current)
  }, [titleDraft])

  useEffect(() => {
    resizeTextarea(descriptionRef.current)
  }, [descriptionDraft])

  function commitTitle() {
    const trimmed = titleDraft.trim()
    if (!trimmed) {
      setTitleDraft(task.title)
      return
    }
    if (trimmed !== task.title) {
      onUpdate({ title: trimmed })
    }
  }

  function commitDescription() {
    const next = descriptionDraft.trim() ? descriptionDraft : null
    if (next !== (task.description ?? null)) {
      onUpdate({ description: next })
    }
  }

  function handleTitleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Enter') {
      event.preventDefault()
      event.currentTarget.blur()
    } else if (event.key === 'Escape') {
      setTitleDraft(task.title)
      event.currentTarget.blur()
    }
  }

  function handleDescriptionKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
      event.preventDefault()
      event.currentTarget.blur()
    } else if (event.key === 'Escape') {
      setDescriptionDraft(task.description ?? '')
      event.currentTarget.blur()
    }
  }

  return (
    <div className="min-w-0 flex-1 overflow-y-auto">
      <div className="mx-auto flex w-full max-w-3xl flex-col px-6 py-8 sm:px-12 lg:py-12">
        {errorMessage && (
          <p
            role="alert"
            className="mb-5 rounded-lg border border-red-500/25 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-300"
          >
            {errorMessage}
          </p>
        )}

        <textarea
          ref={titleRef}
          rows={1}
          maxLength={80}
          aria-label="Título da tarefa"
          value={titleDraft}
          disabled={isSaving}
          onChange={(event) => setTitleDraft(event.target.value.replace(/\r?\n/g, ' '))}
          onBlur={commitTitle}
          onKeyDown={handleTitleKeyDown}
          placeholder="Título da tarefa"
          className="w-full resize-none overflow-hidden bg-transparent text-2xl leading-tight font-semibold tracking-tight text-zinc-50 placeholder:text-zinc-600 focus:outline-none disabled:opacity-75"
        />

        <textarea
          ref={descriptionRef}
          rows={3}
          aria-label="Descrição da tarefa"
          value={descriptionDraft}
          disabled={isSaving}
          onChange={(event) => setDescriptionDraft(event.target.value)}
          onBlur={commitDescription}
          onKeyDown={handleDescriptionKeyDown}
          placeholder="Adicionar descrição…"
          className="mt-4 min-h-24 w-full resize-none overflow-hidden bg-transparent text-[15px] leading-relaxed text-zinc-300 placeholder:text-zinc-500 focus:outline-none disabled:opacity-75"
        />

        <div className="mt-4 flex items-center gap-1.5">
          <button
            type="button"
            disabled
            aria-label="Anexar arquivo (em breve)"
            title="Anexos em breve"
            className="inline-flex size-7 items-center justify-center rounded-md text-zinc-500 disabled:cursor-not-allowed"
          >
            <Paperclip className="size-4" aria-hidden />
          </button>
        </div>

        {task.attachments.length > 0 && (
          <section aria-label="Anexos" className="mt-4 space-y-1.5">
            {task.attachments.map((file) => (
              <div
                key={file.id}
                className="flex items-center gap-2 rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-2 text-xs text-zinc-300 wrap-anywhere"
              >
                <Paperclip className="size-3.5 shrink-0 text-zinc-400" aria-hidden />
                <span>{file.original_name}</span>
              </div>
            ))}
          </section>
        )}

        <section aria-label="Subtarefas" className="mt-6 space-y-2">
          {task.subtasks.length > 0 && (
            <div className="space-y-1">
              <h2 className="text-xs font-medium text-zinc-500">
                Subtarefas ({task.subtasks.length})
              </h2>
              <ul className="divide-y divide-white/[0.05] rounded-xl border border-white/[0.07] bg-white/[0.015]">
                {task.subtasks.map((subtask) => (
                  <li key={subtask.id}>
                    <Link
                      to={`/projects/${task.project_id}/tasks/${subtask.id}`}
                      className="flex items-center gap-2.5 px-3 py-2 text-sm text-zinc-200 transition-colors hover:bg-white/[0.04]"
                    >
                      <TaskStatusIcon status={subtask.status} />
                      <span className="sr-only">{TASK_STATUS_CONFIG[subtask.status].label}</span>
                      <span className="min-w-0 flex-1 truncate">{subtask.title}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <button
            type="button"
            disabled
            title="Criação de subtarefas em breve"
            className="inline-flex items-center gap-1.5 rounded-md py-1 text-xs font-medium text-zinc-400 transition-colors disabled:cursor-not-allowed disabled:opacity-75"
          >
            <Plus className="size-3.5" aria-hidden />
            Adicionar Sub-tarefa
          </button>
        </section>

        {task.blocked_by.length > 0 && (
          <section aria-label="Bloqueada por" className="mt-6 space-y-1.5">
            <h2 className="text-xs font-medium text-zinc-500">Bloqueada por</h2>
            <ul className="divide-y divide-white/[0.05] rounded-xl border border-white/[0.07] bg-white/[0.015]">
              {task.blocked_by.map((blocker) => (
                <li key={blocker.id}>
                  <Link
                    to={`/projects/${task.project_id}/tasks/${blocker.id}`}
                    className="flex items-center gap-2.5 px-3 py-2 text-sm text-zinc-300 transition-colors hover:bg-white/[0.04]"
                  >
                    <TaskStatusIcon status={blocker.status} />
                    <span className="sr-only">{TASK_STATUS_CONFIG[blocker.status].label}</span>
                    <span className="min-w-0 flex-1 truncate">{blocker.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <TaskActivitySection task={task} members={members} />
      </div>
    </div>
  )
}
