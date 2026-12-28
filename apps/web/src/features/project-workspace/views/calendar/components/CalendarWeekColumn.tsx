import { Plus } from 'lucide-react'
import type { TaskSummary } from '@taskflow/contracts'
import { useTaskDrop } from '@/features/tasks/dnd/useTaskDnd'
import type { CalendarDay } from '../utils/calendarDates'
import CalendarWeekTaskCard from './CalendarWeekTaskCard'

interface CalendarWeekColumnProps {
  day: CalendarDay
  tasks: readonly TaskSummary[]
  onOpenTask: (taskId: string) => void
  onCreateTask: (dueDate: string) => void
}

export default function CalendarWeekColumn({
  day,
  tasks,
  onOpenTask,
  onCreateTask,
}: CalendarWeekColumnProps) {
  const { ref, isDropTarget } = useTaskDrop(`calendar-week:${day.key}`, {
    label: day.fullLabel,
    changes: { due_date: day.key },
  })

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
        <button
          type="button"
          onClick={() => onCreateTask(day.key)}
          aria-label={`Nova tarefa em ${day.fullLabel}`}
          title={`Nova tarefa em ${day.fullLabel}`}
          className="ml-auto grid size-6 place-items-center self-center rounded-md text-muted-foreground transition-colors hover:bg-hover hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
        >
          <Plus className="size-3.5" aria-hidden />
        </button>
      </header>

      <div className="min-h-0 flex-1 space-y-2 overflow-y-auto p-2.5">
        {tasks.length === 0 ? (
          <p className="px-0.5 py-1 text-xs text-subtle">Sem tarefas</p>
        ) : (
          tasks.map((task) => (
            <CalendarWeekTaskCard
              key={task.id}
              task={task}
              onOpen={() => onOpenTask(task.id)}
            />
          ))
        )}
      </div>
    </section>
  )
}
