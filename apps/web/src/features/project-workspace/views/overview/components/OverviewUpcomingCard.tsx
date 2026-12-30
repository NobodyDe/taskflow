import { useMemo } from 'react'
import { Check, UserRound } from 'lucide-react'
import { Link } from 'react-router'
import type { TaskSummary } from '@taskflow/contracts'
import PersonAvatar from '@/components/common/PersonAvatar'
import { useMoveTask } from '@/features/tasks/api'
import TaskPriorityIcon from '@/features/tasks/components/TaskPriorityIcon'
import TaskStatusIcon from '@/features/tasks/components/TaskStatusIcon'
import { TASK_PRIORITY_CONFIG } from '@/features/tasks/constants/taskPriority'
import { TASK_STATUS_CONFIG } from '@/features/tasks/constants/taskStatus'
import { getTaskDueState, parseTaskDueDate } from '@/features/tasks/utils/getTaskDueState'
import { formatUpcomingDueLabel, getUpcomingTasks } from '../utils/overviewMetrics'

interface OverviewUpcomingCardProps {
  projectId: string
  tasks: TaskSummary[]
  isLoading: boolean
}

export default function OverviewUpcomingCard({
  projectId,
  tasks,
  isLoading,
}: OverviewUpcomingCardProps) {
  const upcoming = useMemo(() => getUpcomingTasks(tasks, 6), [tasks])
  const { mutate: moveTask } = useMoveTask(projectId)

  return (
    <section
      aria-labelledby="overview-upcoming-heading"
      className="rounded-xl border border-white/[0.08] bg-card p-6"
    >
      <header className="flex items-center justify-between gap-3">
        <h2
          id="overview-upcoming-heading"
          className="text-[15px] font-semibold tracking-tight text-foreground"
        >
          Próximas tarefas
        </h2>
        <Link
          to={`/projects/${projectId}/list`}
          className="text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          Ver lista
        </Link>
      </header>

      {isLoading ? (
        <p role="status" className="mt-4 text-xs text-muted-foreground">
          Carregando tarefas…
        </p>
      ) : upcoming.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">Nenhuma tarefa com prazo próximo.</p>
      ) : (
        <ul className="mt-4 divide-y divide-white/[0.06]">
          {upcoming.map((task) => {
            const due = task.due_date ? parseTaskDueDate(task.due_date) : null
            const dueState = getTaskDueState(due, task.status)
            const isUrgent = dueState === 'overdue' || dueState === 'due_soon'
            const dueLabel = due ? formatUpcomingDueLabel(due) : null
            const fullName = task.assignee
              ? `${task.assignee.first_name} ${task.assignee.last_name}`.trim()
              : 'Sem responsável'

            return (
              <li
                key={task.id}
                className="group -mx-2 flex items-center gap-2.5 rounded-lg px-2 py-2.5 transition-colors hover:bg-white/[0.03]"
              >
                <button
                  type="button"
                  aria-label={`Concluir tarefa ${task.title}`}
                  title="Marcar como concluída"
                  onClick={() => moveTask({ task, changes: { status: 'done' } })}
                  className="grid size-4 shrink-0 place-items-center rounded-full border border-white/20 text-transparent transition-colors hover:border-emerald-400 hover:bg-emerald-400/15 hover:text-emerald-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  <Check className="size-2.5" strokeWidth={3} aria-hidden />
                </button>

                <span className="shrink-0" title={TASK_STATUS_CONFIG[task.status].label}>
                  <TaskStatusIcon status={task.status} />
                </span>

                <Link
                  to={`/projects/${projectId}/tasks/${task.id}`}
                  className="min-w-0 flex-1 truncate text-sm font-medium text-foreground transition-colors hover:text-white focus-visible:underline focus-visible:outline-none"
                >
                  {task.title}
                </Link>

                <span
                  className="shrink-0"
                  title={
                    task.priority
                      ? `Prioridade: ${TASK_PRIORITY_CONFIG[task.priority].label}`
                      : 'Sem prioridade'
                  }
                >
                  <TaskPriorityIcon
                    priority={task.priority}
                    colored={task.priority !== null}
                    className="size-3.5"
                  />
                </span>

                {dueLabel && task.due_date && (
                  <time
                    dateTime={task.due_date}
                    className={`shrink-0 text-xs font-medium tabular-nums ${
                      isUrgent ? 'text-red-400' : 'text-muted-foreground'
                    }`}
                  >
                    {dueLabel}
                  </time>
                )}

                {task.assignee ? (
                  <PersonAvatar
                    person={task.assignee}
                    title={fullName}
                    className="size-6 border border-white/10 text-[10px]"
                  />
                ) : (
                  <span
                    title={fullName}
                    className="grid size-6 shrink-0 place-items-center rounded-full border border-white/10 text-zinc-400"
                  >
                    <UserRound className="size-3.5" aria-hidden />
                  </span>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
