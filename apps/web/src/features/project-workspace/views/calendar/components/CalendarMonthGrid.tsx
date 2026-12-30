import type { ProjectWithTaskCounts, TaskSummary } from '@taskflow/contracts'
import { WEEKDAY_LABELS, type CalendarDay } from '../utils/calendarDates'
import type { ProjectCalendarEvent } from '../utils/groupProjectsByDate'
import CalendarMonthCell from './CalendarMonthCell'

const EMPTY_TASKS: readonly TaskSummary[] = []
const EMPTY_PROJECT_EVENTS: readonly ProjectCalendarEvent[] = []

interface CalendarMonthGridProps {
  days: readonly CalendarDay[]
  tasksByDate: ReadonlyMap<string, TaskSummary[]>
  projectsByDate?: ReadonlyMap<string, ProjectCalendarEvent[]>
  projectsById?: ReadonlyMap<string, ProjectWithTaskCounts>
  onOpenTask: (task: TaskSummary) => void
  onOpenProject?: (projectId: string) => void
  onCreateTask?: (dueDate: string) => void
}

export default function CalendarMonthGrid({
  days,
  tasksByDate,
  projectsByDate,
  projectsById,
  onOpenTask,
  onOpenProject,
  onCreateTask,
}: CalendarMonthGridProps) {
  const weekCount = Math.max(1, Math.ceil(days.length / 7))

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-auto bg-background">
      <div className="flex min-h-full min-w-[840px] flex-1 flex-col">
        <div
          role="row"
          className="grid shrink-0 grid-cols-7 border-b border-border bg-background"
        >
          {WEEKDAY_LABELS.map((label) => (
            <div
              key={label}
              role="columnheader"
              className="px-3 py-2 text-xs font-medium text-muted-foreground"
            >
              {label}
            </div>
          ))}
        </div>

        <div
          role="grid"
          aria-label="Calendário mensal de tarefas"
          className="grid flex-1 grid-cols-7"
          style={{ gridTemplateRows: `repeat(${weekCount}, minmax(128px, 1fr))` }}
        >
          {days.map((day) => (
            <CalendarMonthCell
              key={day.key}
              day={day}
              tasks={tasksByDate.get(day.key) ?? EMPTY_TASKS}
              projectEvents={projectsByDate?.get(day.key) ?? EMPTY_PROJECT_EVENTS}
              projectsById={projectsById}
              onOpenTask={onOpenTask}
              onOpenProject={onOpenProject}
              onCreateTask={onCreateTask}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
