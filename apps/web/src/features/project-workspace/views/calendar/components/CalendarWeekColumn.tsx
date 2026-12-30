import { Plus } from 'lucide-react'
import type { ProjectWithTaskCounts, TaskSummary } from '@taskflow/contracts'
import { useTaskDrop } from '@/features/tasks/dnd/useTaskDnd'
import type { CalendarDay } from '../utils/calendarDates'
import type { ProjectCalendarEvent } from '../utils/groupProjectsByDate'
import CalendarProjectPill from './CalendarProjectPill'
import CalendarWeekTaskCard from './CalendarWeekTaskCard'

const EMPTY_PROJECT_EVENTS: readonly ProjectCalendarEvent[] = []

interface CalendarWeekColumnProps {
  day: CalendarDay
  tasks: readonly TaskSummary[]
  projectEvents?: readonly ProjectCalendarEvent[]
  projectsById?: ReadonlyMap<string, ProjectWithTaskCounts>
  onOpenTask: (task: TaskSummary) => void
  onOpenProject?: (projectId: string) => void
  onCreateTask?: (dueDate: string) => void
}

export default function CalendarWeekColumn({
  day,
  tasks,
  projectEvents = EMPTY_PROJECT_EVENTS,
  projectsById,
  onOpenTask,
  onOpenProject,
  onCreateTask,
}: CalendarWeekColumnProps) {
  const { ref, isDropTarget } = useTaskDrop(`calendar-week:${day.key}`, {
    label: day.fullLabel,
    changes: { due_date: day.key },
  })

  const isEmpty = projectEvents.length === 0 && tasks.length === 0

  return (
    <section
      ref={ref}
      aria-label={day.fullLabel}
      aria-current={day.isToday ? 'date' : undefined}
      className={`flex min-h-0 flex-col bg-background transition-colors ${
        isDropTarget ? 'bg-[#5e6ad2]/[0.08] ring-1 ring-inset ring-[#5e6ad2]/50' : ''
      }`}
    >
      <header className="flex shrink-0 items-baseline gap-1.5 border-b border-border px-3 py-3">
        <time
          dateTime={day.key}
          className={`text-lg leading-none font-semibold tabular-nums ${
            day.isToday ? 'text-[#7b86eb]' : 'text-foreground'
          }`}
        >
          {day.dayNumber}
        </time>
        <span className="text-xs font-medium text-muted-foreground">{day.weekdayShort}</span>
        {onCreateTask && (
          <button
            type="button"
            onClick={() => onCreateTask(day.key)}
            aria-label={`Nova tarefa em ${day.fullLabel}`}
            title={`Nova tarefa em ${day.fullLabel}`}
            className="ml-auto grid size-6 place-items-center self-center rounded-md text-muted-foreground transition-colors hover:bg-hover hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
          >
            <Plus className="size-3.5" aria-hidden />
          </button>
        )}
      </header>

      <div className="min-h-0 flex-1 space-y-2 overflow-y-auto p-2.5">
        {isEmpty ? (
          <p className="px-0.5 py-1 text-xs text-subtle">Sem tarefas</p>
        ) : (
          <>
            {projectEvents.map((event) => (
              <CalendarProjectPill
                key={event.id}
                event={event}
                variant="week"
                onOpen={() => onOpenProject?.(event.project.id)}
              />
            ))}
            {tasks.map((task) => (
              <CalendarWeekTaskCard
                key={task.id}
                task={task}
                project={projectsById?.get(task.project_id)}
                onOpen={() => onOpenTask(task)}
              />
            ))}
          </>
        )}
      </div>
    </section>
  )
}
