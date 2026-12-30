import type { ProjectWithTaskCounts, TaskSummary } from '@taskflow/contracts'
import type { CalendarDay } from '../utils/calendarDates'
import type { ProjectCalendarEvent } from '../utils/groupProjectsByDate'
import CalendarWeekColumn from './CalendarWeekColumn'

const EMPTY_TASKS: readonly TaskSummary[] = []
const EMPTY_PROJECT_EVENTS: readonly ProjectCalendarEvent[] = []

interface CalendarWeekGridProps {
  days: readonly CalendarDay[]
  tasksByDate: ReadonlyMap<string, TaskSummary[]>
  projectsByDate?: ReadonlyMap<string, ProjectCalendarEvent[]>
  projectsById?: ReadonlyMap<string, ProjectWithTaskCounts>
  onOpenTask: (task: TaskSummary) => void
  onOpenProject?: (projectId: string) => void
  onCreateTask?: (dueDate: string) => void
}

export default function CalendarWeekGrid({
  days,
  tasksByDate,
  projectsByDate,
  projectsById,
  onOpenTask,
  onOpenProject,
  onCreateTask,
}: CalendarWeekGridProps) {
  return (
    <div className="flex min-h-0 flex-1 overflow-x-auto bg-background">
      <div
        role="grid"
        aria-label="Calendário semanal de tarefas"
        className="grid min-h-full min-w-[980px] flex-1 grid-cols-7 divide-x divide-border"
      >
        {days.map((day) => (
          <CalendarWeekColumn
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
  )
}
