import { Plus } from 'lucide-react'
import type { TaskStatus, TaskSummary } from '@taskflow/contracts'
import { useProjectWorkspaceContext } from '@/features/project-workspace/hooks/useProjectWorkspaceContext'
import TaskStatusIcon from '@/features/tasks/components/TaskStatusIcon'
import { TASK_STATUS_CONFIG } from '@/features/tasks/constants/taskStatus'
import Card from './Card'

interface ColumnProps {
  status: TaskStatus
  tasks: TaskSummary[]
  onOpen: (id: string) => void
  onDelete: (task: TaskSummary) => void
}

export default function Column({ status, tasks, onOpen, onDelete }: ColumnProps) {
  const { label } = TASK_STATUS_CONFIG[status]
  const { openNewTask } = useProjectWorkspaceContext()
  return (
    <section aria-label={label} className="min-w-[min(15rem,80vw)] max-w-[22rem] flex-1">
      <header className="sticky top-0 z-10 flex items-center gap-2 bg-background px-1 pb-3">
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
      <ol className="space-y-2.5">
        {tasks.map((task) => (
          <li key={task.id}>
            <Card task={task} onOpen={() => onOpen(task.id)} onDelete={() => onDelete(task)} />
          </li>
        ))}
      </ol>
    </section>
  )
}
