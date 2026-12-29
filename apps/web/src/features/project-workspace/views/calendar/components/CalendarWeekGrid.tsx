import type { TaskSummary } from '@taskflow/contracts'
import type { CalendarDay } from '../utils/calendarDates'
import CalendarWeekColumn from './CalendarWeekColumn'

const EMPTY_TASKS: readonly TaskSummary[] = []

interface CalendarWeekGridProps {
  days: readonly CalendarDay[]
  tasksByDate: ReadonlyMap<string, TaskSummary[]>
  onOpenTask: (taskId: string) => void
  onCreateTask: (dueDate: string) => void
}

export default function CalendarWeekGrid({
  days,
  tasksByDate,
  onOpenTask,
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
            onOpenTask={onOpenTask}
            onCreateTask={onCreateTask}
          />
        ))}
      </div>
    </div>
  )
}
