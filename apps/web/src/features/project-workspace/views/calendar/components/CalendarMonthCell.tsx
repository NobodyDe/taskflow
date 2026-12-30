import { Plus } from 'lucide-react'
import { Popover } from 'radix-ui'
import type { ProjectWithTaskCounts, TaskSummary } from '@taskflow/contracts'
import { useTaskDrop } from '@/features/tasks/dnd/useTaskDnd'
import type { CalendarDay } from '../utils/calendarDates'
import type { ProjectCalendarEvent } from '../utils/groupProjectsByDate'
import CalendarMonthTaskPill from './CalendarMonthTaskPill'
import CalendarProjectPill from './CalendarProjectPill'

const MAX_VISIBLE_ITEMS = 3
const EMPTY_PROJECT_EVENTS: readonly ProjectCalendarEvent[] = []

interface CalendarMonthCellProps {
  day: CalendarDay
  tasks: readonly TaskSummary[]
  projectEvents?: readonly ProjectCalendarEvent[]
  projectsById?: ReadonlyMap<string, ProjectWithTaskCounts>
  onOpenTask: (task: TaskSummary) => void
  onOpenProject?: (projectId: string) => void
  onCreateTask?: (dueDate: string) => void
}

export default function CalendarMonthCell({
  day,
  tasks,
  projectEvents = EMPTY_PROJECT_EVENTS,
  projectsById,
  onOpenTask,
  onOpenProject,
  onCreateTask,
}: CalendarMonthCellProps) {
  const { ref, isDropTarget } = useTaskDrop(`calendar-month:${day.key}`, {
    label: day.fullLabel,
    changes: { due_date: day.key },
  })

  const totalCount = projectEvents.length + tasks.length
  const visibleProjectEvents = projectEvents.slice(0, MAX_VISIBLE_ITEMS)
  const remainingSlots = Math.max(0, MAX_VISIBLE_ITEMS - visibleProjectEvents.length)
  const visibleTasks = tasks.slice(0, remainingSlots)
  const hiddenCount = Math.max(0, totalCount - (visibleProjectEvents.length + visibleTasks.length))

  return (
    <div
      ref={ref}
      aria-current={day.isToday ? 'date' : undefined}
      className={`group/cell relative flex min-h-0 flex-col gap-1.5 border-r border-b border-border p-2 transition-colors [&:nth-child(7n)]:border-r-0 ${
        day.isCurrentMonth ? 'bg-background' : 'bg-secondary/50'
      } ${isDropTarget ? 'bg-[#5e6ad2]/10 ring-1 ring-inset ring-[#5e6ad2]/50' : ''}`}
    >
      <div className="flex items-center justify-between gap-1">
        <time
          dateTime={day.key}
          className={
            day.isToday
              ? 'inline-flex size-6 items-center justify-center rounded-full bg-[#5e6ad2] text-xs font-semibold text-white tabular-nums'
              : `inline-flex h-6 items-center px-0.5 text-xs font-medium tabular-nums ${
                  day.isCurrentMonth ? 'text-foreground/85' : 'text-subtle'
                }`
          }
        >
          {day.dayNumber}
        </time>

        {onCreateTask && (
          <button
            type="button"
            onClick={() => onCreateTask(day.key)}
            aria-label={`Nova tarefa em ${day.fullLabel}`}
            title={`Nova tarefa em ${day.fullLabel}`}
            className="grid size-6 place-items-center rounded-md text-muted-foreground transition-opacity hover:bg-hover hover:text-foreground focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover/cell:opacity-100"
          >
            <Plus className="size-3.5" aria-hidden />
          </button>
        )}
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-1">
        {visibleProjectEvents.map((event) => (
          <CalendarProjectPill
            key={event.id}
            event={event}
            onOpen={() => onOpenProject?.(event.project.id)}
          />
        ))}

        {visibleTasks.map((task) => (
          <CalendarMonthTaskPill
            key={task.id}
            task={task}
            project={projectsById?.get(task.project_id)}
            onOpen={() => onOpenTask(task)}
          />
        ))}

        {hiddenCount > 0 && (
          <Popover.Root>
            <Popover.Trigger asChild>
              <button
                type="button"
                className="w-fit rounded px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-hover hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
              >
                +{hiddenCount} mais
              </button>
            </Popover.Trigger>
            <Popover.Portal>
              <Popover.Content
                align="start"
                sideOffset={6}
                className="z-50 w-72 rounded-xl border border-border bg-popover p-2.5 shadow-2xl"
              >
                <div className="mb-2 flex items-center justify-between gap-2 border-b border-border pb-2">
                  <p className="text-xs font-semibold text-foreground">{day.fullLabel}</p>
                  {onCreateTask && (
                    <button
                      type="button"
                      onClick={() => onCreateTask(day.key)}
                      aria-label={`Nova tarefa em ${day.fullLabel}`}
                      className="grid size-6 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-hover hover:text-foreground"
                    >
                      <Plus className="size-3.5" aria-hidden />
                    </button>
                  )}
                </div>
                <div className="max-h-64 space-y-1.5 overflow-y-auto">
                  {projectEvents.map((event) => (
                    <CalendarProjectPill
                      key={event.id}
                      event={event}
                      onOpen={() => onOpenProject?.(event.project.id)}
                    />
                  ))}
                  {tasks.map((task) => (
                    <CalendarMonthTaskPill
                      key={task.id}
                      task={task}
                      project={projectsById?.get(task.project_id)}
                      draggable={false}
                      onOpen={() => onOpenTask(task)}
                    />
                  ))}
                </div>
              </Popover.Content>
            </Popover.Portal>
          </Popover.Root>
        )}
      </div>
    </div>
  )
}
