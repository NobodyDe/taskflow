import { ArrowUp, Paperclip, UserRound } from 'lucide-react'
import type { ProjectMember, TaskDetails } from '@taskflow/contracts'
import TaskStatusIcon from '@/features/tasks/components/TaskStatusIcon'
import { formatRelativeTime } from '@/lib/date/formatRelativeTime'
import { parseApiDate } from '@/lib/date/parseApiDate'
import { useAuthStore } from '@/stores/useAuthStore'

interface TaskActivitySectionProps {
  task: TaskDetails
  members: ProjectMember[]
}

interface ActivityEvent {
  id: string
  icon: 'creator' | 'completed'
  actor?: string
  description: string
  date: Date
}

function formatFullDate(date: Date) {
  return date.toLocaleString('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default function TaskActivitySection({ task, members }: TaskActivitySectionProps) {
  const currentUser = useAuthStore((state) => state.user)
  const creator = members.find((member) => member.id === task.created_by)
  const creatorName = creator
    ? `${creator.first_name} ${creator.last_name}`.trim()
    : currentUser?.id === task.created_by && currentUser.first_name
      ? `${currentUser.first_name} ${currentUser.last_name ?? ''}`.trim()
      : 'Alguém'

  const events: ActivityEvent[] = []
  const createdAt = parseApiDate(task.created_at)
  if (!Number.isNaN(createdAt.getTime())) {
    events.push({
      id: 'created',
      icon: 'creator',
      actor: creatorName,
      description: 'criou esta tarefa',
      date: createdAt,
    })
  }

  if (task.completed_at) {
    const completedAt = parseApiDate(task.completed_at)
    if (!Number.isNaN(completedAt.getTime())) {
      events.push({
        id: 'completed',
        icon: 'completed',
        description: 'Tarefa marcada como concluída',
        date: completedAt,
      })
    }
  }

  return (
    <section
      aria-labelledby="task-activity-heading"
      className="mt-8 border-t border-white/[0.08] pt-6"
    >
      <div className="mb-5 flex items-center justify-between">
        <h2 id="task-activity-heading" className="text-sm font-semibold text-zinc-100">
          Atividade
        </h2>
      </div>

      {events.length > 0 && (
        <ol className="relative mb-6 space-y-4">
          {events.map((event, index) => {
            const hasNext = index < events.length - 1
            return (
              <li key={event.id} className="relative flex items-center gap-3 text-xs text-zinc-400">
                {hasNext && (
                  <span
                    aria-hidden
                    className="absolute top-5 left-[9px] h-[calc(100%+4px)] w-px bg-white/[0.08]"
                  />
                )}
                <span className="relative z-10 flex size-5 shrink-0 items-center justify-center rounded-full bg-background">
                  {event.icon === 'completed' ? (
                    <TaskStatusIcon status="done" />
                  ) : creator ? (
                    <span
                      aria-hidden
                      style={{ backgroundColor: creator.color_hex }}
                      className="grid size-5 place-items-center rounded-full text-[9px] font-semibold text-white"
                    >
                      {creator.initials}
                    </span>
                  ) : (
                    <span
                      aria-hidden
                      className="grid size-5 place-items-center rounded-full border border-white/10 bg-[#232326] text-zinc-400"
                    >
                      <UserRound className="size-3" />
                    </span>
                  )}
                </span>
                <p className="min-w-0 leading-relaxed">
                  {event.actor && (
                    <span className="font-medium text-zinc-200">{event.actor} </span>
                  )}
                  <span>{event.description}</span>
                  <span aria-hidden> · </span>
                  <time
                    dateTime={event.date.toISOString()}
                    title={formatFullDate(event.date)}
                    className="text-zinc-500"
                  >
                    {formatRelativeTime(event.date)}
                  </time>
                </p>
              </li>
            )
          })}
        </ol>
      )}

      <div
        title="Comentários em breve"
        className="flex items-center gap-3 rounded-xl border border-white/[0.08] bg-task-card px-3.5 py-2.5"
      >
        <span
          aria-hidden
          style={{ backgroundColor: currentUser?.color_hex }}
          className="grid size-6 shrink-0 place-items-center rounded-full border border-white/10 bg-[#26262a] text-[10px] font-semibold text-white"
        >
          {currentUser?.initials ?? <UserRound className="size-3.5 text-zinc-400" />}
        </span>
        <input
          type="text"
          disabled
          aria-label="Deixe um comentário (em breve)"
          placeholder="Deixe um comentário…"
          className="min-w-0 flex-1 bg-transparent text-sm text-zinc-300 placeholder:text-zinc-500 focus:outline-none disabled:cursor-not-allowed"
        />
        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            disabled
            aria-label="Anexar arquivo ao comentário (em breve)"
            title="Anexos em breve"
            className="grid size-7 place-items-center rounded-md text-zinc-500 disabled:cursor-not-allowed"
          >
            <Paperclip className="size-3.5" aria-hidden />
          </button>
          <button
            type="button"
            disabled
            aria-label="Enviar comentário (em breve)"
            title="Comentários em breve"
            className="grid size-7 place-items-center rounded-full border border-white/10 bg-white/[0.04] text-zinc-500 disabled:cursor-not-allowed"
          >
            <ArrowUp className="size-3.5" aria-hidden />
          </button>
        </div>
      </div>
    </section>
  )
}
