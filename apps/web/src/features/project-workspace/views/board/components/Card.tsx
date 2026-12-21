import {
  CalendarDays,
  CornerDownRight,
  MessageSquare,
  Paperclip,
  Trash2,
  UserRound,
} from 'lucide-react'
import type { TaskSummary } from '@taskflow/contracts'
import TaskTags from '@/features/tasks/components/TaskTags'
import { parseApiDate } from '@/lib/date/parseApiDate'
import { NO_PRIORITY, TASK_PRIORITY_CONFIG } from '@/features/tasks/constants/taskPriority'

const shortDate = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'short' })

interface CardProps {
  task: TaskSummary
  onOpen: () => void
  onDelete: () => void
}

export default function Card({ task, onOpen, onDelete }: CardProps) {
  const { title, description, tags, priority, assignee, due_date, attachments_count, comments } =
    task
  const config = priority ? TASK_PRIORITY_CONFIG[priority] : NO_PRIORITY
  const due = due_date ? new Date(`${due_date}T00:00:00`) : null
  const overdue = due && task.status !== 'done' && due.getTime() < new Date().setHours(0, 0, 0, 0)
  const fullName = assignee ? `${assignee.first_name} ${assignee.last_name}` : 'Sem responsável'

  return (
    <article className="group relative rounded-xl border border-white/[0.075] bg-[#19191b] transition-colors hover:border-white/15 hover:bg-[#1e1e21]">
      <button
        type="button"
        onClick={onOpen}
        aria-label={`Abrir tarefa ${title}`}
        className="flex w-full flex-col gap-3 rounded-xl p-4 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <span className="flex w-full items-center gap-1.5 pr-6 text-[11px] text-zinc-400">
          <span className="size-1.5 rounded-full" style={{ backgroundColor: config.color }} />
          {config.label}
          {task.parent_task_id && (
            <span className="ml-1 inline-flex items-center gap-1">
              <CornerDownRight size={12} aria-hidden />
              Subtarefa
            </span>
          )}
        </span>
        <span className="flex w-full flex-col gap-1.5">
          <span className="text-sm leading-snug font-medium tracking-tight wrap-anywhere">
            {title}
          </span>
          {description && (
            <span className="line-clamp-2 text-xs leading-relaxed wrap-anywhere text-muted-foreground">
              {description}
            </span>
          )}
        </span>
        <TaskTags tags={tags} />
        <span className="flex w-full items-center gap-3 text-[11px] text-zinc-400">
          {due && due_date ? (
            <time
              dateTime={due_date}
              className={`inline-flex items-center gap-1 ${overdue ? 'text-red-400' : ''}`}
              title={overdue ? 'Prazo vencido' : 'Prazo'}
            >
              <CalendarDays size={13} aria-hidden /> {shortDate.format(due)}
            </time>
          ) : (
            <span>Criada em {shortDate.format(parseApiDate(task.created_at))}</span>
          )}
          {attachments_count > 0 && (
            <span className="inline-flex items-center gap-1" title="Anexos">
              <Paperclip size={12} />
              {attachments_count}
            </span>
          )}
          {comments > 0 && (
            <span className="inline-flex items-center gap-1" title="Comentários">
              <MessageSquare size={12} />
              {comments}
            </span>
          )}
          <span
            className="ml-auto flex size-6 shrink-0 items-center justify-center rounded-full border border-white/10 text-[10px] font-semibold"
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
      </button>
      <button
        type="button"
        aria-label={`Excluir tarefa ${title}`}
        title="Excluir tarefa"
        onClick={onDelete}
        className="absolute top-2 right-2 rounded-lg p-2 text-muted-foreground transition hover:bg-white/5 hover:text-red-400 focus-visible:opacity-100 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100"
      >
        <Trash2 size={14} aria-hidden />
      </button>
    </article>
  )
}
