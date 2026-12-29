import { useMemo } from 'react'
import { Clock } from 'lucide-react'
import { TASK_STATUSES, type ProjectWithTaskCounts, type TaskSummary } from '@taskflow/contracts'
import { isProjectClosed } from '@/features/projects/utils/isProjectClosed'
import TaskStatusIcon from '@/features/tasks/components/TaskStatusIcon'
import { TASK_STATUS_CONFIG } from '@/features/tasks/constants/taskStatus'
import { parseApiDate } from '@/lib/date/parseApiDate'
import { getDaysUntilDate, getOverviewProgress } from '../utils/overviewMetrics'

const fullDateFormatter = new Intl.DateTimeFormat('pt-BR', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

interface OverviewProgressCardProps {
  project: ProjectWithTaskCounts
  tasks: TaskSummary[]
  isLoading: boolean
}

export default function OverviewProgressCard({
  project,
  tasks,
  isLoading,
}: OverviewProgressCardProps) {
  const metrics = useMemo(() => getOverviewProgress(tasks), [tasks])

  const dueDate = parseApiDate(project.due_at)
  const hasValidDue = !Number.isNaN(dueDate.getTime())
  const daysUntilDue = hasValidDue ? getDaysUntilDate(dueDate) : null
  const formattedDue = hasValidDue ? fullDateFormatter.format(dueDate) : null

  let dueSummary: string | null = null
  let isProjectOverdue = false
  if (formattedDue && daysUntilDue !== null) {
    if (isProjectClosed(project.status)) {
      dueSummary = `Prazo em ${formattedDue}`
    } else if (daysUntilDue < 0) {
      const overdueDays = Math.abs(daysUntilDue)
      dueSummary = `${overdueDays} ${overdueDays === 1 ? 'dia' : 'dias'} após ${formattedDue}`
      isProjectOverdue = true
    } else if (daysUntilDue === 0) {
      dueSummary = `Vence hoje (${formattedDue})`
    } else if (daysUntilDue === 1) {
      dueSummary = `Falta 1 dia até ${formattedDue}`
    } else {
      dueSummary = `Faltam ${daysUntilDue} dias até ${formattedDue}`
    }
  }

  const totalCount = isLoading && tasks.length === 0 ? project.tasks_total : metrics.total
  const doneCount = isLoading && tasks.length === 0 ? project.tasks_done : metrics.done
  const percent = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0

  return (
    <section
      aria-labelledby="overview-progress-heading"
      className="rounded-xl border border-white/[0.08] bg-card p-6"
    >
      <header className="flex flex-wrap items-center justify-between gap-2">
        <h2
          id="overview-progress-heading"
          className="text-[15px] font-semibold tracking-tight text-foreground"
        >
          Progresso
        </h2>
        <span className="text-sm text-muted-foreground tabular-nums">
          {doneCount} de {totalCount}{' '}
          {totalCount === 1 ? 'tarefa concluída' : 'tarefas concluídas'}
        </span>
      </header>

      <div className="mt-5 flex flex-wrap items-baseline gap-3.5">
        <span className="text-4xl leading-none font-semibold tracking-tight text-foreground tabular-nums">
          {percent}%
        </span>

        {dueSummary && (
          <span
            className={`text-sm ${isProjectOverdue ? 'text-red-400' : 'text-muted-foreground'}`}
          >
            {dueSummary}
          </span>
        )}

        {metrics.overdue > 0 && (
          <span className="inline-flex items-center gap-1.5 rounded-md border border-red-500/20 bg-red-500/10 px-2.5 py-1 text-xs font-medium text-red-400 tabular-nums">
            <Clock className="size-3.5 shrink-0" aria-hidden />
            {metrics.overdue} {metrics.overdue === 1 ? 'atrasada' : 'atrasadas'}
          </span>
        )}
      </div>

      <div
        role="img"
        aria-label={`Distribuição das tarefas por status: ${percent}% concluído`}
        className="mt-5 flex h-2.5 w-full gap-0.5 overflow-hidden rounded-full bg-white/[0.06]"
      >
        {metrics.total > 0 &&
          TASK_STATUSES.map((status) => {
            const count = metrics.counts[status]
            if (count === 0) return null
            const width = `${(count / metrics.total) * 100}%`
            const config = TASK_STATUS_CONFIG[status]
            return (
              <div
                key={status}
                style={{ width, backgroundColor: config.color }}
                title={`${config.label}: ${count}`}
                className="h-full transition-[width] duration-300 first:rounded-l-full last:rounded-r-full"
              />
            )
          })}
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2.5">
        {TASK_STATUSES.map((status) => {
          const config = TASK_STATUS_CONFIG[status]
          return (
            <div key={status} className="inline-flex items-center gap-2 text-sm">
              <TaskStatusIcon status={status} />
              <span className="text-muted-foreground">{config.label}</span>
              <span className="font-semibold text-foreground tabular-nums">
                {metrics.counts[status]}
              </span>
            </div>
          )
        })}
      </div>
    </section>
  )
}
