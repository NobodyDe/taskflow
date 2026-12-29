import { Plus } from 'lucide-react'
import type { TaskStatus, TaskSummary } from '@taskflow/contracts'
import { useProjectWorkspaceContext } from '@/features/project-workspace/hooks/useProjectWorkspaceContext'
import TaskStatusIcon from '@/features/tasks/components/TaskStatusIcon'
import { TASK_STATUS_CONFIG } from '@/features/tasks/constants/taskStatus'
import { useTaskDrop } from '@/features/tasks/dnd/useTaskDnd'
import Card from './Card'

interface ColumnProps {
  status: TaskStatus
  tasks: TaskSummary[]
  onOpen: (id: string) => void
  onDelete: (task: TaskSummary) => void
  onStatusChange: (task: TaskSummary, status: TaskStatus) => void
}

export default function Column({ status, tasks, onOpen, onDelete, onStatusChange }: ColumnProps) {
  const { label } = TASK_STATUS_CONFIG[status]
  const { ref, isDropTarget } = useTaskDrop(`status:${status}`, { label, changes: { status } })
  const { openNewTask } = useProjectWorkspaceContext()
  return (
    <section
      ref={ref}
      aria-label={label}
      className={`flex min-h-0 max-w-[22rem] min-w-[min(15rem,80vw)] flex-1 flex-col overflow-hidden rounded-xl bg-board-column outline-offset-4 ${isDropTarget ? 'outline outline-white/20' : ''}`}
    >
      <header className="flex shrink-0 items-center gap-2 px-3 pt-3 pb-2">
        <TaskStatusIcon status={status} />
        <h2 className="text-sm font-semibold">{label}</h2>
        <span className="text-xs font-medium text-muted-foreground tabular-nums">
          {tasks.length}
        </span>
        <button
          type="button"
          aria-label={`Nova tarefa em ${label}`}
          aria-haspopup="dialog"
          onClick={() => openNewTask(status)}
          className="ml-auto rounded-md p-1 text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          <Plus className="size-4" aria-hidden />
        </button>
      </header>
      <ol className="min-h-0 flex-1 space-y-2.5 overflow-y-auto px-3 pt-1 pb-3">
        {tasks.map((task) => (
          <li key={task.id}>
            <Card
              task={task}
              onOpen={() => onOpen(task.id)}
              onDelete={() => onDelete(task)}
              onStatusChange={(nextStatus) => onStatusChange(task, nextStatus)}
            />
          </li>
        ))}
      </ol>
    </section>
  )
}
