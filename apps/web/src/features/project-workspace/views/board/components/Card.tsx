import {
  CalendarDays,
  CornerDownRight,
  MessageSquare,
  Paperclip,
  Trash2,
  UserRound,
} from 'lucide-react'
import type { TaskSummary } from '@taskflow/contracts'
import TaskPriorityIcon from '@/features/tasks/components/TaskPriorityIcon'
import TaskStatusIcon from '@/features/tasks/components/TaskStatusIcon'
import TaskTags from '@/features/tasks/components/TaskTags'
import { TASK_PRIORITY_CONFIG } from '@/features/tasks/constants/taskPriority'
import { useTaskDrag } from '@/features/tasks/dnd/useTaskDnd'
import { getTaskDueState, parseTaskDueDate } from '@/features/tasks/utils/getTaskDueState'
import { parseApiDate } from '@/lib/date/parseApiDate'

const shortDate = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'short' })

interface CardProps {
  task: TaskSummary
  onOpen: () => void
  onDelete: () => void
}

export default function Card({ task, onOpen, onDelete }: CardProps) {
  const {
    title,
    description,
    status,
    tags,
    priority,
    assignee,
    due_date,
    attachments_count,
    comments,
    parent_task_id,
    created_at,
  } = task

  const { ref, handleRef, isDragSource } = useTaskDrag(task)

  const priorityConfig = priority ? TASK_PRIORITY_CONFIG[priority] : null
  const due = due_date ? parseTaskDueDate(due_date) : null
  const dueState = getTaskDueState(due, status)
  const isUrgentDue = dueState === 'overdue' || dueState === 'due_soon'
  const dueTitle =
    dueState === 'overdue'
      ? 'Prazo vencido'
      : dueState === 'due_soon'
        ? 'Prazo em até 2 dias'
        : 'Prazo'

  const createdDate = parseApiDate(created_at)
  const createdLabel = Number.isNaN(createdDate.getTime())
    ? null
    : `Criada em ${shortDate.format(createdDate)}`

  const descriptionPreview = description?.replace(/\s+/g, ' ').trim() || null
  const fullName = assignee ? `${assignee.first_name} ${assignee.last_name}` : 'Sem responsável'
  const hasMetadataRow = Boolean(priorityConfig) || tags.length > 0 || Boolean(parent_task_id)

  return (
    <article
      ref={ref}
      className={`group relative rounded-xl border border-white/[0.075] bg-task-card transition-colors hover:border-white/15 hover:bg-[#1e1e21] ${isDragSource ? 'shadow-2xl' : ''}`}
    >
      <button
        ref={handleRef}
        type="button"
        onClick={onOpen}
        aria-label={`Abrir tarefa ${title}`}
        className="flex w-full min-w-0 flex-col gap-3 rounded-xl p-4 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <span className="flex w-full min-w-0 items-start gap-2 [@media(hover:none)]:pr-7">
          <span className="mt-0.5 shrink-0">
            <TaskStatusIcon status={status} />
          </span>
          <span className="min-w-0 flex-1 text-sm leading-snug font-medium tracking-tight wrap-anywhere">
            {title}
          </span>
          <span
            className="ml-1 flex size-6 shrink-0 items-center justify-center rounded-full border border-white/10 text-[10px] font-semibold transition-opacity [@media(hover:hover)]:group-hover:opacity-0"
            style={{ backgroundColor: assignee?.color_hex }}
            title={fullName}
          >
            {assignee ? (
              <span className="text-white">{assignee.initials}</span>
            ) : (
              <UserRound size={13} aria-hidden />
            )}
          </span>
        </span>

        {descriptionPreview && (
          <span className="line-clamp-2 w-full min-w-0 text-xs leading-relaxed wrap-anywhere text-muted-foreground">
            {descriptionPreview}
          </span>
        )}

        {hasMetadataRow && (
          <span className="flex w-full min-w-0 flex-wrap items-center gap-1.5">
            {priorityConfig && (
              <span
                className="inline-flex size-6 shrink-0 items-center justify-center rounded-full border border-white/10"
                title={`Prioridade: ${priorityConfig.label}`}
              >
                <TaskPriorityIcon priority={priority} colored className="size-3.5" />
                <span className="sr-only">Prioridade: {priorityConfig.label}</span>
              </span>
            )}
            <TaskTags tags={tags} inline />
            {parent_task_id && (
              <span className="inline-flex h-6 items-center gap-1 rounded-full border border-white/10 px-2 text-[11px] text-zinc-400">
                <CornerDownRight size={12} aria-hidden />
                Subtarefa
              </span>
            )}
          </span>
        )}

        <span className="flex w-full min-w-0 items-center gap-3 text-[11px] text-zinc-400">
          {due && due_date ? (
            <time
              dateTime={due_date}
              className={`inline-flex items-center gap-1 ${isUrgentDue ? 'text-red-400' : ''}`}
              title={dueTitle}
            >
              <CalendarDays size={13} aria-hidden /> {shortDate.format(due)}
            </time>
          ) : (
            createdLabel && <span>{createdLabel}</span>
          )}
          {(attachments_count > 0 || comments > 0) && (
            <span className="ml-auto inline-flex items-center gap-3">
              {attachments_count > 0 && (
                <span className="inline-flex items-center gap-1" title="Anexos">
                  <Paperclip size={12} aria-hidden />
                  {attachments_count}
                </span>
              )}
              {comments > 0 && (
                <span className="inline-flex items-center gap-1" title="Comentários">
                  <MessageSquare size={12} aria-hidden />
                  {comments}
                </span>
              )}
            </span>
          )}
        </span>
      </button>
      <button
        type="button"
        aria-label={`Excluir tarefa ${title}`}
        title="Excluir tarefa"
        onClick={onDelete}
        className="absolute top-3.5 right-3.5 rounded-full p-1.5 text-muted-foreground transition hover:bg-white/5 hover:text-red-400 focus-visible:bg-[#1e1e21] focus-visible:opacity-100 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100"
      >
        <Trash2 size={14} aria-hidden />
      </button>
    </article>
  )
}
