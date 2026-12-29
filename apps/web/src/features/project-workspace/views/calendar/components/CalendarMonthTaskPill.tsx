import type { TaskSummary } from '@taskflow/contracts'
import TaskPriorityIcon from '@/features/tasks/components/TaskPriorityIcon'
import { useTaskDrag } from '@/features/tasks/dnd/useTaskDnd'
import CalendarTaskAvatar from './CalendarTaskAvatar'

interface CalendarMonthTaskPillProps {
  task: TaskSummary
  onOpen: () => void
  draggable?: boolean
}

export default function CalendarMonthTaskPill({
  task,
  onOpen,
  draggable = true,
}: CalendarMonthTaskPillProps) {
  const { ref, handleRef, isDragSource } = useTaskDrag(task, { disabled: !draggable })

  return (
    <div ref={draggable ? ref : undefined} className="min-w-0">
      <button
        ref={draggable ? handleRef : undefined}
        type="button"
        onClick={onOpen}
        aria-label={`Abrir tarefa ${task.title}`}
        className={`flex w-full min-w-0 items-center gap-1.5 rounded-md border border-white/[0.08] bg-task-card px-2 py-1 text-left transition-colors hover:border-white/15 hover:bg-hover focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring ${
          isDragSource ? 'opacity-50 shadow-lg' : ''
        } ${task.status === 'done' ? 'opacity-65' : ''}`}
      >
        <TaskPriorityIcon
          priority={task.priority}
          colored={Boolean(task.priority)}
          className="size-3.5"
        />
        <span className="min-w-0 flex-1 truncate text-xs font-medium text-foreground">
          {task.title}
        </span>
        <CalendarTaskAvatar assignee={task.assignee} size="sm" />
      </button>
    </div>
  )
}
